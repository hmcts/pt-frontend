import type { Request } from 'express';

import { isAnswered } from '../../../../main/steps/landlord-response/your-response/review-proposed-rent/index';

import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

const CASE_REF = '1234123412341234';
const STEP_NAME = 'review-proposed-rent';
const FIELD = 'agreeWithRentProposedByTenant';
const DETAILS = 'landlordProposedRentAmountAndReasons';

describe('landlord-response review-proposed-rent step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  const makeReq = (stepData: Record<string, unknown> = {}): Request =>
    ({
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: { [STEP_NAME]: stepData } } },
    }) as unknown as Request;

  const detailsValidator = capturedConfig.fields[0].options[1].subFields[DETAILS].validator;

  it('reveals the details under No, not Yes', () => {
    expect(capturedConfig.fields[0].options[0].subFields).toBeUndefined();
    expect(capturedConfig.fields[0].options[1].value).toBe('No');
  });

  it('accepts details of 500 characters and rejects 501', () => {
    expect(detailsValidator('a'.repeat(500))).toBe(true);
    expect(detailsValidator('a'.repeat(501))).toBe(`errors.${DETAILS}.invalid`);
  });

  describe('beforeRedirect', () => {
    it('clears the details when the landlord agrees', () => {
      const stepData = { [FIELD]: 'Yes', [`${FIELD}.${DETAILS}`]: 'old text' };
      capturedConfig.beforeRedirect(makeReq(stepData));
      expect(stepData[`${FIELD}.${DETAILS}`]).toBe('');
    });

    it('keeps the details when the landlord does not agree', () => {
      const stepData = { [FIELD]: 'No', [`${FIELD}.${DETAILS}`]: '950 a month' };
      capturedConfig.beforeRedirect(makeReq(stepData));
      expect(stepData[`${FIELD}.${DETAILS}`]).toBe('950 a month');
    });
  });

  describe('isAnswered', () => {
    it.each([
      ['no case', undefined, false],
      ['no response yet', {}, false],
      ['Yes', { landlordResponse: { [FIELD]: 'Yes' } }, true],
      ['No with details', { landlordResponse: { [FIELD]: 'No', [DETAILS]: '950 a month' } }, true],
      ['No with details missing', { landlordResponse: { [FIELD]: 'No', [DETAILS]: null } }, false],
    ])('returns the right answer for %s', (_label, ccdCase, expected) => {
      expect(isAnswered(ccdCase as never)).toBe(expected);
    });
  });

  it('reads the answer from the case loaded into the session', () => {
    const req = makeReq();
    (req.session as unknown as Record<string, unknown>).ccdCase = { landlordResponse: { [FIELD]: 'Yes' } };
    expect(capturedConfig.isAnswered(req)).toBe(true);
  });

  describe('getInitialFormData', () => {
    const withCase = (stepData: Record<string, unknown>, landlordResponse?: Record<string, unknown>): Request => {
      const req = makeReq(stepData);
      (req.session as unknown as Record<string, unknown>).ccdCase = { landlordResponse };
      return req;
    };

    it('uses what the landlord has entered this session', () => {
      const req = withCase({ [FIELD]: 'No', [`${FIELD}.${DETAILS}`]: 'typed now' }, { [FIELD]: 'Yes' });
      expect(capturedConfig.getInitialFormData(req)).toEqual({ [FIELD]: 'No', [`${FIELD}.${DETAILS}`]: 'typed now' });
    });

    it('falls back to the saved answer and details', () => {
      const req = withCase({}, { [FIELD]: 'No', [DETAILS]: 'saved reasons' });
      expect(capturedConfig.getInitialFormData(req)).toEqual({
        [FIELD]: 'No',
        [`${FIELD}.${DETAILS}`]: 'saved reasons',
      });
    });

    it('does not bring back saved details once the answer is Yes', () => {
      const req = withCase({ [FIELD]: 'Yes' }, { [FIELD]: 'No', [DETAILS]: 'saved reasons' });
      expect(capturedConfig.getInitialFormData(req)).toEqual({ [FIELD]: 'Yes' });
    });

    it('is empty when nothing has been answered', () => {
      expect(capturedConfig.getInitialFormData(withCase({}))).toEqual({});
    });
  });

  it('links to the tenant application and builds the proposed rent rows', () => {
    expect(capturedConfig.extendGetContent(makeReq())).toEqual({
      viewTenantsApplicationUrl: `/${CASE_REF}/landlord-response/view-tenants-application`,
      proposedRentRows: [],
    });
  });
});
