import type { Request } from 'express';

import '../../../../main/steps/landlord-response/your-response/hardship/index';

import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

const CASE_REF = '1234123412341234';
const STEP_NAME = 'hardship';
const FIELD = 'respondToTribunalAboutTenantExperiencingHardshipAnswers';
const DETAILS = 'tenantsAnswersExperiencingHardshipResponse';

describe('landlord-response hardship step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  const makeReq = (stepData: Record<string, unknown> = {}, landlordResponse?: Record<string, unknown>): Request =>
    ({
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: { [STEP_NAME]: stepData } }, ccdCase: { landlordResponse } },
    }) as unknown as Request;

  it.each([
    ['ab', true],
    ['a', `errors.${DETAILS}.tooShort`],
    ['a'.repeat(501), `errors.${DETAILS}.invalid`],
  ])('validates the response %#', (value, expected) => {
    expect(capturedConfig.fields[0].options[0].subFields[DETAILS].validator(value)).toBe(expected);
  });

  it.each([
    ['No', ''],
    ['Yes', 'my response'],
  ])('keeps the response on redirect only for Yes (%s)', (answer, expected) => {
    const stepData = { [FIELD]: answer, [`${FIELD}.${DETAILS}`]: 'my response' };
    capturedConfig.beforeRedirect(makeReq(stepData));
    expect(stepData[`${FIELD}.${DETAILS}`]).toBe(expected);
  });

  it.each([
    ['nothing saved', undefined, false],
    ['No', { [FIELD]: 'No' }, true],
    ['Yes with a response', { [FIELD]: 'Yes', [DETAILS]: 'my response' }, true],
    ['Yes without a response', { [FIELD]: 'Yes' }, false],
  ])('isAnswered for %s', (_label, landlordResponse, expected) => {
    expect(capturedConfig.isAnswered(makeReq({}, landlordResponse))).toBe(expected);
  });

  it.each([
    [
      'what was entered this session',
      { [FIELD]: 'Yes', [`${FIELD}.${DETAILS}`]: 'typed now' },
      { [FIELD]: 'No' },
      { [FIELD]: 'Yes', [`${FIELD}.${DETAILS}`]: 'typed now' },
    ],
    [
      'the saved answer and response',
      {},
      { [FIELD]: 'Yes', [DETAILS]: 'saved response' },
      { [FIELD]: 'Yes', [`${FIELD}.${DETAILS}`]: 'saved response' },
    ],
    [
      'no saved response once the answer is No',
      { [FIELD]: 'No' },
      { [FIELD]: 'Yes', [DETAILS]: 'saved' },
      { [FIELD]: 'No' },
    ],
    ['nothing when unanswered', {}, undefined, {}],
  ])('getInitialFormData uses %s', (_label, stepData, landlordResponse, expected) => {
    expect(capturedConfig.getInitialFormData(makeReq(stepData, landlordResponse))).toEqual(expected);
  });

  it('links to the tenant application and builds the hardship rows', () => {
    expect(capturedConfig.extendGetContent(makeReq())).toEqual({
      viewTenantsApplicationUrl: `/${CASE_REF}/landlord-response/view-tenants-application`,
      hardshipRows: [],
    });
  });
});
