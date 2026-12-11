import {
  type UploadLimits,
  acceptAttributeFor,
  extensionOf,
  maxFileSizeBytes,
  maxFileSizeMB,
  maxTotalFileSizeBytes,
} from '@utils/documentUploadValidation';

export type DocumentSlice =
  | 'propertyDetails'
  | 'noticeOfRentIncreaseDetails'
  | 'tenancyAgreementDetails'
  | 'rentDetails'
  | 'landlordResponse';

export interface DocumentFieldDefinition {
  slice: DocumentSlice;
  ptApiField: string;
  ccdField: string;
  documentType: string;
  multiple?: boolean;
  maxFileSizeMB?: number; // falls back to the maxFileSizeMB config value if not set
  extraExtensions?: Readonly<Record<string, number>>; // additional file types such as .mp3 and .mp4 outside of default, each mapped to its max size in MB
}

export const DOCUMENT_FIELDS = {
  floorPlanDocuments: {
    slice: 'propertyDetails',
    ptApiField: 'floorPlanDocuments',
    ccdField: 'floorPlanDocuments',
    documentType: 'propertyFloorPlan',
    multiple: true,
  },
  outsidePropertyDocuments: {
    slice: 'propertyDetails',
    ptApiField: 'outsidePropertyDocuments',
    ccdField: 'outsidePropertyDocuments',
    documentType: 'outsideProperty',
    multiple: true,
  },
  repairsEvidenceDocuments: {
    slice: 'propertyDetails',
    ptApiField: 'repairsEvidenceDocuments',
    ccdField: 'repairsEvidenceDocuments',
    documentType: 'tenantRepairsEvidence',
    multiple: true,
    extraExtensions: { '.mp3': 100, '.mp4': 100 },
  },
  propertyRoomsDocuments: {
    slice: 'propertyDetails',
    ptApiField: 'propertyRoomsDocuments',
    ccdField: 'roomsDocuments',
    documentType: 'propertyRooms',
    multiple: true,
  },
  landlordNoticeProposingNewRentDocument: {
    slice: 'noticeOfRentIncreaseDetails',
    ptApiField: 'landlordNoticeProposingNewRentDocument',
    ccdField: 'landlordNoticeProposingNewRentDocument',
    documentType: 'newRentIncreaseNotice',
  },
  noticeNotLegallyValidDocuments: {
    slice: 'noticeOfRentIncreaseDetails',
    ptApiField: 'noticeNotLegallyValidDocuments',
    ccdField: 'noticeNotLegallyValidDocuments',
    documentType: 'noticeNotLegallyValidEvidence',
    multiple: true,
  },
  rentIncreaseHardshipDocuments: {
    slice: 'noticeOfRentIncreaseDetails',
    ptApiField: 'rentIncreaseHardshipDocuments',
    ccdField: 'rentIncreaseHardshipDocuments',
    documentType: 'hardshipEvidence',
    multiple: true,
    extraExtensions: { '.mp3': 100, '.mp4': 100 },
  },
  tenancyAgreementDocument: {
    slice: 'tenancyAgreementDetails',
    ptApiField: 'tenancyAgreementDocument',
    ccdField: 'tenancyAgreementDocument',
    documentType: 'tenancyAgreement',
  },
  suggestedMarketRentEvidence: {
    slice: 'rentDetails',
    ptApiField: 'suggestedMarketRentEvidence',
    ccdField: 'suggestedMarketRentEvidence',
    documentType: 'tenantProposedRentEvidence',
    multiple: true,
    extraExtensions: { '.mp3': 100, '.mp4': 100 },
  },
  tenancyDetailsResponseEvidence: {
    slice: 'landlordResponse',
    ptApiField: 'tenancyDetailsResponseEvidence',
    ccdField: 'tenancyDetailsResponseEvidence',
    documentType: 'evidenceSupportingResponseToTenancyDetails',
    multiple: true,
    extraExtensions: { '.mp3': 100, '.mp4': 100 },
  },
  propertyDetailsResponseEvidence: {
    slice: 'landlordResponse',
    ptApiField: 'propertyDetailsResponseEvidence',
    ccdField: 'propertyDetailsResponseEvidence',
    documentType: 'evidenceSupportingResponseToPropertyDetails',
    multiple: true,
    extraExtensions: { '.mp3': 100, '.mp4': 100 },
  },
  proposedRentResponseEvidence: {
    slice: 'landlordResponse',
    ptApiField: 'proposedRentResponseEvidence',
    ccdField: 'proposedRentResponseEvidence',
    documentType: 'evidenceSupportingRespondentProposedRentAndReasons',
    multiple: true,
    extraExtensions: { '.mp3': 100, '.mp4': 100 },
  },
} satisfies Record<string, DocumentFieldDefinition>;

export type DocumentFieldKey = keyof typeof DOCUMENT_FIELDS;

// Lookups keyed on a URL parameter or a persisted value cannot be narrowed to a known key,
// so they widen here and the caller handles an unknown field.
export const documentFieldFor = (key: string): DocumentFieldDefinition | undefined =>
  (DOCUMENT_FIELDS as Record<string, DocumentFieldDefinition>)[key];

export const maxFileSizeMBFor = (key: string): number | undefined => documentFieldFor(key)?.maxFileSizeMB;

const extraExtensionsOf = (field?: DocumentFieldDefinition): string[] => Object.keys(field?.extraExtensions ?? {});

export const acceptFor = (key: string): string => acceptAttributeFor(extraExtensionsOf(documentFieldFor(key)));

export const maxFileSizeMBForFile = (field: DocumentFieldDefinition, filename: string): number =>
  field.extraExtensions?.[extensionOf(filename)] ?? maxFileSizeMB(field.maxFileSizeMB);

export const largestFileSizeMB = (field: DocumentFieldDefinition): number =>
  Math.max(maxFileSizeMB(field.maxFileSizeMB), ...Object.values(field.extraExtensions ?? {}));

export const uploadLimitsFor = (field: DocumentFieldDefinition, filename: string): UploadLimits => ({
  maxBytes: maxFileSizeBytes(maxFileSizeMBForFile(field, filename)),
  maxTotalBytes: maxTotalFileSizeBytes(),
  extraExtensions: extraExtensionsOf(field),
});
