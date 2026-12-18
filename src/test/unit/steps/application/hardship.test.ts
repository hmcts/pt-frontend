import type { Request } from 'express';
import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/application-documents/landlords-notice/hardship';

import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => {
  const actual = jest.requireActual('@modules/steps');
  return { ...actual, createFormStep: jest.fn((config: unknown) => actual.createFormStep(config)) };
});

jest.mock('../../../../main/modules/steps/i18n', () => ({
  loadStepNamespace: jest.fn(),
  getStepTranslations: jest.fn(() => ({})),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

jest.mock('../../../../main/modules/i18n', () => ({
  getRequestLanguage: jest.fn(() => 'en'),
  getCommonTranslations: jest.fn(() => ({})),
}));

jest.mock('@services/ccd/ccdApiClient', () => ({
  getCaseApi: jest.fn(() => ({ updateCase: jest.fn().mockResolvedValue({}) })),
}));

const CASE_REF = '1234123412341234';
const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

describe('application hardship step', () => {
  const nunjucksEnv = { render: jest.fn(() => '') } as unknown as Environment;
  const stepName = 'hardship';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const post = async (body: Record<string, unknown>): Promise<{ req: any; res: any; next: jest.Mock }> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = { redirect: jest.fn(), render: jest.fn(), send: jest.fn(), locals: {} } as any;
    res.status = jest.fn(() => res);

    const req = {
      body,
      originalUrl: `/${CASE_REF}/${stepName}`,
      query: { lang: 'en' },
      params: { caseReference: CASE_REF },
      session: {
        formData: { [CASE_REF]: {} },
      },
      app: { locals: { nunjucksEnv } },
      i18n: { getResourceBundle: jest.fn(() => ({})) },
      res,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;

    const next = jest.fn();

    if (!step.postController) {
      throw new Error('expected postController');
    }
    await step.postController.post(req, res, next);
    return { req, res, next };
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('clears rentIncreaseToCauseHardshipDetails when No is selected', async () => {
    const { req, res } = await post({
      action: 'continue',
      rentIncreaseToCauseHardship: 'No',
      'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails': 'some reason',
    });

    expect(res.redirect).toHaveBeenCalled();
    expect(req.session.formData[CASE_REF][stepName]).toStrictEqual({
      rentIncreaseToCauseHardship: 'No',
    });
  });

  describe('hardship details validator', () => {
    const detailsField = 'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails';

    it('accepts details up to the maximum length', async () => {
      const { res } = await post({
        action: 'continue',
        rentIncreaseToCauseHardship: 'Yes',
        [detailsField]: 'a'.repeat(500),
      });

      expect(res.render).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalled();
    });

    it('returns the invalid error key when the details are too long', async () => {
      const { res } = await post({
        action: 'continue',
        rentIncreaseToCauseHardship: 'Yes',
        [detailsField]: 'a'.repeat(501),
      });

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.render.mock.calls[0][1].errors).toEqual({
        [detailsField]: 'errors.rentIncreaseToCauseHardshipDetails.invalid',
      });
    });
  });

  describe('isAnswered', () => {
    const isAnswered = (noticeOfRentIncreaseDetails?: Record<string, unknown>): unknown =>
      step.isAnswered?.({ session: { ccdCase: { noticeOfRentIncreaseDetails } } } as unknown as Request);

    it('is not answered when nothing has been saved', () => {
      expect(isAnswered()).toBe(false);
      expect(isAnswered({})).toBe(false);
    });

    it('is answered when the citizen said the increase would cause hardship', () => {
      expect(isAnswered({ rentIncreaseToCauseHardship: 'Yes' })).toBe(true);
    });

    it('is answered when the citizen said the increase would not cause hardship', () => {
      expect(isAnswered({ rentIncreaseToCauseHardship: 'No' })).toBe(true);
    });
  });

  describe('getInitialFormData', () => {
    const detailsField = 'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails';
    const makeReq = (
      stepFormData: Record<string, unknown> = {},
      noticeOfRentIncreaseDetails?: Record<string, unknown>
    ): Request =>
      ({
        params: { caseReference: CASE_REF },
        session: {
          formData: { [CASE_REF]: { [stepName]: stepFormData } },
          ccdCase: { noticeOfRentIncreaseDetails },
        },
      }) as unknown as Request;

    it('prefills the saved answer and details from the case', () => {
      const req = makeReq(
        {},
        { rentIncreaseToCauseHardship: 'Yes', rentIncreaseToCauseHardshipDetails: 'some hardship' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        rentIncreaseToCauseHardship: 'Yes',
        [detailsField]: 'some hardship',
      });
    });

    it('prefills the saved answer without details when none were given', () => {
      expect(capturedConfig.getInitialFormData(makeReq({}, { rentIncreaseToCauseHardship: 'Yes' }))).toEqual({
        rentIncreaseToCauseHardship: 'Yes',
      });
    });

    it('does not prefill details when the saved answer is No', () => {
      const req = makeReq({}, { rentIncreaseToCauseHardship: 'No', rentIncreaseToCauseHardshipDetails: 'stale text' });

      expect(capturedConfig.getInitialFormData(req)).toEqual({ rentIncreaseToCauseHardship: 'No' });
    });

    it('prefers the values in the session over the saved case', () => {
      const req = makeReq(
        { rentIncreaseToCauseHardship: 'Yes', [detailsField]: 'from session' },
        { rentIncreaseToCauseHardship: 'No', rentIncreaseToCauseHardshipDetails: 'from case' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        rentIncreaseToCauseHardship: 'Yes',
        [detailsField]: 'from session',
      });
    });

    it('returns nothing when the question has not been answered', () => {
      expect(capturedConfig.getInitialFormData(makeReq())).toEqual({});
    });
  });

  describe('beforeRedirect', () => {
    const detailsField = 'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails';
    const run = (stepData: Record<string, unknown>): Record<string, unknown> => {
      const req = {
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: { [stepName]: stepData } } },
      } as unknown as Request;
      capturedConfig.beforeRedirect(req);
      return stepData;
    };

    it('keeps the details when the answer is Yes', () => {
      expect(run({ rentIncreaseToCauseHardship: 'Yes', [detailsField]: 'some text' })).toEqual({
        rentIncreaseToCauseHardship: 'Yes',
        [detailsField]: 'some text',
      });
    });

    it('clears the previously saved details when the answer changes to No', () => {
      expect(run({ rentIncreaseToCauseHardship: 'No', [detailsField]: 'stale text' })).toEqual({
        rentIncreaseToCauseHardship: 'No',
      });
    });
  });
});
