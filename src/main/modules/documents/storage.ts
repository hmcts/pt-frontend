import type { Request } from 'express';

import { DOCUMENT_FIELDS, type DocumentFieldDefinition, documentFieldFor } from './documentFields';

import { Logger } from '@modules/logger';
import { getScopedFormData } from '@modules/steps/formBuilder/helpers';
import { getCaseApi } from '@services/ccd/ccdApiClient';
import {
  CITIZEN_DELETE_DOCUMENT,
  CITIZEN_UPLOAD_DOCUMENT,
  RESPONDENT_DELETE_DOCUMENT,
  RESPONDENT_UPLOAD_DOCUMENT,
} from '@services/ccd/ccdCase.interface';
import type { CdamDocument } from '@services/cdam/documentUpload.interface';
import { getPtApi } from '@services/ptApi/ptApiClient';

const logger = Logger.getLogger('documentStorage');

export interface PtApiDocument {
  id?: number;
  url?: string;
  binaryUrl?: string;
  filename?: string;
  contentType?: string;
  size?: number;
}

export interface CcdUploadedDocument {
  id?: number;
  documentType: string;
  document: {
    document_url: string;
    document_binary_url: string;
    document_filename: string;
    document_hash?: string;
  };
  contentType?: string;
  sizeInBytes?: number;
}

export interface DisplayDocument {
  index: number;
  id?: number;
  document_url: string;
  document_filename: string;
  content_type?: string;
  sizeInBytes?: number;
}

type PtApiApplication = Record<string, Record<string, unknown> | unknown>;

export const toDisplayDocuments = (docs: CcdUploadedDocument[]): DisplayDocument[] =>
  docs.map((doc, index) => ({
    index,
    id: doc.id,
    document_url: doc.document.document_url,
    document_filename: doc.document.document_filename,
    content_type: doc.contentType,
    sizeInBytes: doc.sizeInBytes,
  }));

export const cdamToCcdDocument = (cdamDoc: CdamDocument, field: DocumentFieldDefinition): CcdUploadedDocument => ({
  documentType: field.documentType,
  document: {
    document_url: cdamDoc.document_url,
    document_binary_url: cdamDoc.document_binary_url,
    document_filename: cdamDoc.document_filename,
    document_hash: cdamDoc.document_hash,
  },
  contentType: cdamDoc.content_type,
  sizeInBytes: cdamDoc.size,
});

const ptApiToCcdDocument = (doc: PtApiDocument, field: DocumentFieldDefinition): CcdUploadedDocument | undefined => {
  if (!doc?.url || !doc.binaryUrl) {
    return undefined;
  }
  return {
    id: doc.id,
    documentType: field.documentType,
    document: {
      document_url: doc.url,
      document_binary_url: doc.binaryUrl,
      document_filename: doc.filename ?? '',
    },
    contentType: doc.contentType,
    sizeInBytes: doc.size,
  };
};

const readSlice = (application: PtApiApplication, field: DocumentFieldDefinition): unknown => {
  const slice = application?.[field.slice] as Record<string, unknown> | undefined;
  return slice?.[field.ptApiField];
};

export const readAllDocuments = async (req: Request): Promise<Record<string, CcdUploadedDocument[]>> => {
  const caseReference = String(req.params.caseReference);
  const application = (await getPtApi(req.session.user).getCaseByCaseReference(
    caseReference
  )) as unknown as PtApiApplication;

  const result: Record<string, CcdUploadedDocument[]> = {};

  for (const [key, field] of Object.entries(DOCUMENT_FIELDS)) {
    const raw = readSlice(application, field);
    const docs = (Array.isArray(raw) ? raw : [raw])
      .map(doc => ptApiToCcdDocument(doc as PtApiDocument, field))
      .filter((doc): doc is CcdUploadedDocument => doc !== undefined);

    result[key] = docs;
  }

  return result;
};

export const readDocuments = async (req: Request, fieldKey: string): Promise<CcdUploadedDocument[]> =>
  (await readAllDocuments(req))[fieldKey] ?? [];

const toPayload = (field: DocumentFieldDefinition, docs: CcdUploadedDocument[]): Record<string, unknown> => ({
  [field.slice]: {
    [field.ccdField]: field.multiple ? docs.map(value => ({ value })) : (docs[0] ?? null),
  },
});

const citizenDocumentEvents = { upload: CITIZEN_UPLOAD_DOCUMENT, delete: CITIZEN_DELETE_DOCUMENT };
const respondentDocumentEvents = { upload: RESPONDENT_UPLOAD_DOCUMENT, delete: RESPONDENT_DELETE_DOCUMENT };

const documentEventsFor = (field: DocumentFieldDefinition) =>
  field.slice === 'landlordResponse' ? respondentDocumentEvents : citizenDocumentEvents;

const requireField = (fieldKey: string): DocumentFieldDefinition => {
  const field = documentFieldFor(fieldKey);
  if (!field) {
    throw new Error(`Unknown document field ${fieldKey}`);
  }
  return field;
};

const submitEvent = async (req: Request, eventName: string, data: Record<string, unknown>): Promise<void> => {
  const caseReference = String(req.params.caseReference);
  const caseApi = getCaseApi(req.session.user);

  const payload = { documentIdToDelete: null, ...data };

  const { token } = await caseApi.getEventTrigger(caseReference, eventName);
  await caseApi.triggerEvent(caseReference, payload, eventName, token);
};

export const saveDocuments = async (req: Request, fieldKey: string, docs: CcdUploadedDocument[]): Promise<void> => {
  const field = requireField(fieldKey);

  await submitEvent(req, documentEventsFor(field).upload, toPayload(field, docs));
  logger.info('Saved documents', { fieldKey, count: docs.length });
};

export const deleteDocumentById = async (req: Request, fieldKey: string, documentId: number): Promise<void> => {
  const field = requireField(fieldKey);

  await submitEvent(req, documentEventsFor(field).delete, { documentIdToDelete: String(documentId) });
  forgetDeletedDocument(req, field, documentId);
  logger.info('Deleted document', { fieldKey, documentId });
};

// The section CYAs read uploads from the session (a step's saved `documents`, then the case cached by the
// task list), so a deleted document has to leave both or its row keeps showing until the session is cleared.
const forgetDeletedDocument = (req: Request, field: DocumentFieldDefinition, documentId: number): void => {
  const isDeleted = (doc: unknown): boolean => (doc as { id?: number } | null)?.id === documentId;

  const slice = (req.session.ccdCase as PtApiApplication | undefined)?.[field.slice] as
    | Record<string, unknown>
    | undefined;
  if (slice) {
    const cached = slice[field.ptApiField];
    if (Array.isArray(cached)) {
      slice[field.ptApiField] = cached.filter(doc => !isDeleted(doc));
    } else if (isDeleted(cached)) {
      slice[field.ptApiField] = null;
    }
  }

  for (const stepData of Object.values(getScopedFormData(req))) {
    if (Array.isArray(stepData?.documents)) {
      stepData.documents = stepData.documents.filter((doc: unknown) => !isDeleted(doc));
    }
  }
};
