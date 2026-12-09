import { readDocuments } from '@modules/documents/storage';
import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => ({
  createFormStep: jest.fn(),
}));
jest.mock('@modules/documents/storage', () => ({
  ...jest.requireActual('@modules/documents/storage'),
  readDocuments: jest.fn(),
}));

import '../../../../main/steps/landlord-response/your-response/upload-evidence-proposed-rent/index';

const mockedReadDocuments = readDocuments as jest.MockedFunction<typeof readDocuments>;

describe('upload-evidence-proposed-rent step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  it('is registered as its own step with its own template and document field', () => {
    expect(capturedConfig.stepName).toBe('upload-evidence-proposed-rent');
    expect(capturedConfig.customTemplate).toMatch(/uploadEvidenceProposedRent\.njk$/);
    expect(capturedConfig.documentField).toBe('proposedRentResponseEvidence');
  });

  it('has one optional file upload field', () => {
    expect(capturedConfig.fields).toEqual([
      expect.objectContaining({ name: 'documents', type: 'file', required: false }),
    ]);
  });

  it('reads the evidence from the case on every render, not from the session', async () => {
    mockedReadDocuments.mockResolvedValue([
      {
        id: 7,
        documentType: 'evidenceSupportingRespondentProposedRentAndReasons',
        document: {
          document_url: 'http://cdam/cases/documents/abc',
          document_binary_url: 'http://cdam/cases/documents/abc/binary',
          document_filename: 'rent-evidence.pdf',
        },
      },
    ]);

    const data = await capturedConfig.getInitialFormData({});

    expect(mockedReadDocuments).toHaveBeenCalledWith(expect.anything(), 'proposedRentResponseEvidence');
    expect(data.documents).toEqual([expect.objectContaining({ id: 7, document_filename: 'rent-evidence.pdf' })]);
  });

  it('shows an empty list when the landlord has not uploaded anything', async () => {
    mockedReadDocuments.mockResolvedValue([]);

    const data = await capturedConfig.getInitialFormData({});

    expect(data.documents).toEqual([]);
  });
});
