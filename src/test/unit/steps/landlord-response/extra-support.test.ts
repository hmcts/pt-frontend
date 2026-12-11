import type { Request } from 'express';

import { isAnswered } from '../../../../main/steps/landlord-response/your-response/extra-support';

import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
}));

const CASE_REF = '1234123412341234';
const STEP_NAME = 'extra-support';
const FIELD = 'extraSupportRequired';
const DETAILS = 'extraSupportRequiredDetails';

describe('landlord-response extra-support step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  const makeReq = (stepData: Record<string, unknown> = {}, landlordResponse?: Record<string, unknown>): Request =>
    ({
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: { [STEP_NAME]: stepData } }, ccdCase: { landlordResponse } },
    }) as unknown as Request;

  const detailsValidator = capturedConfig.fields[0].options[0].subFields[DETAILS].validator;

  it.each([
    ['a', `errors.${DETAILS}.tooShort`],
    ['ab', true],
    ['a'.repeat(500), true],
    ['a'.repeat(501), `errors.${DETAILS}.invalid`],
  ])('validates details of length %#', (value, expected) => {
    expect(detailsValidator(value)).toBe(expected);
  });

  it('clears the details when the landlord does not need support', () => {
    const stepData = { [FIELD]: 'No', [`${FIELD}.${DETAILS}`]: 'old text' };
    capturedConfig.beforeRedirect(makeReq(stepData));
    expect(stepData[`${FIELD}.${DETAILS}`]).toBe('');
  });

  it.each([
    ['no response yet', {}, false],
    ['No', { landlordResponse: { [FIELD]: 'No' } }, true],
    ['Yes with details', { landlordResponse: { [FIELD]: 'Yes', [DETAILS]: 'Large print' } }, true],
    ['Yes with details missing', { landlordResponse: { [FIELD]: 'Yes' } }, false],
  ])('isAnswered for %s', (_label, ccdCase, expected) => {
    expect(isAnswered(ccdCase as never)).toBe(expected);
  });

  it('pre-fills the saved answer and details', () => {
    const req = makeReq({}, { [FIELD]: 'Yes', [DETAILS]: 'Large print' });
    expect(capturedConfig.getInitialFormData(req)).toEqual({ [FIELD]: 'Yes', [`${FIELD}.${DETAILS}`]: 'Large print' });
  });

  it('does not bring back saved details once the answer is No', () => {
    const req = makeReq({ [FIELD]: 'No' }, { [FIELD]: 'Yes', [DETAILS]: 'Large print' });
    expect(capturedConfig.getInitialFormData(req)).toEqual({ [FIELD]: 'No' });
  });
});
