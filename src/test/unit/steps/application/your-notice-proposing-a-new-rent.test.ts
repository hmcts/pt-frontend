import type { Request } from 'express';
import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/application-documents/landlords-notice/your-notice-proposing-a-new-rent';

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

describe('application your-notice-proposing-a-new-rent step', () => {
  const nunjucksEnv = { render: jest.fn(() => '') } as unknown as Environment;
  const stepName = 'your-notice-proposing-a-new-rent';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const post = async (body: Record<string, unknown>): Promise<{ req: any; res: any; next: jest.Mock }> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = { redirect: jest.fn(), render: jest.fn(), send: jest.fn(), locals: {} } as any;
    res.status = jest.fn(() => res);

    const req = {
      body,
      originalUrl: `/1234123412341234/${stepName}`,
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

  it('clears noticeNotLegallyValidDetails when Yes is selected', async () => {
    const { req, res } = await post({
      action: 'continue',
      noticeLegallyValid: 'Yes',
      'noticeLegallyValid.noticeNotLegallyValidDetails': 'some reason',
    });

    expect(res.redirect).toHaveBeenCalled();
    expect(req.session.formData[CASE_REF][stepName]).toStrictEqual({
      noticeLegallyValid: 'Yes',
    });
  });

  describe('reason validator', () => {
    const reasonField = 'noticeLegallyValid.noticeNotLegallyValidDetails';

    it('accepts a reason up to the maximum length', async () => {
      const { res } = await post({ action: 'continue', noticeLegallyValid: 'no', [reasonField]: 'a'.repeat(500) });

      expect(res.render).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalled();
    });

    it('returns the invalid error key when the reason is too long', async () => {
      const { res } = await post({ action: 'continue', noticeLegallyValid: 'No', [reasonField]: 'a'.repeat(501) });

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.render.mock.calls[0][1].errors).toEqual({
        [reasonField]: 'errors.noticeNotLegallyValidDetails.invalid',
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

    it('is answered when the citizen said the notice is legally valid', () => {
      expect(isAnswered({ noticeLegallyValid: 'Yes' })).toBe(true);
    });

    it('is answered when the citizen said the notice is not legally valid', () => {
      expect(isAnswered({ noticeLegallyValid: 'No' })).toBe(true);
    });
  });

  describe('getInitialFormData', () => {
    const reasonField = 'noticeLegallyValid.noticeNotLegallyValidDetails';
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
      const req = makeReq({}, { noticeLegallyValid: 'No', noticeNotLegallyValidDetails: 'not valid because' });

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        noticeLegallyValid: 'No',
        [reasonField]: 'not valid because',
      });
    });

    it('prefills the saved answer without details when none were given', () => {
      expect(capturedConfig.getInitialFormData(makeReq({}, { noticeLegallyValid: 'No' }))).toEqual({
        noticeLegallyValid: 'No',
      });
    });

    it('does not prefill details when the saved answer is Yes', () => {
      const req = makeReq({}, { noticeLegallyValid: 'Yes', noticeNotLegallyValidDetails: 'stale text' });

      expect(capturedConfig.getInitialFormData(req)).toEqual({ noticeLegallyValid: 'Yes' });
    });

    it('prefers the values in the session over the saved case', () => {
      const req = makeReq(
        { noticeLegallyValid: 'No', [reasonField]: 'from session' },
        { noticeLegallyValid: 'Yes', noticeNotLegallyValidDetails: 'from case' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        noticeLegallyValid: 'No',
        [reasonField]: 'from session',
      });
    });

    it('returns nothing when the question has not been answered', () => {
      expect(capturedConfig.getInitialFormData(makeReq())).toEqual({});
    });
  });

  describe('beforeRedirect', () => {
    const detailsField = 'noticeLegallyValid.noticeNotLegallyValidDetails';
    const run = (stepData: Record<string, unknown>): Record<string, unknown> => {
      const req = {
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: { [stepName]: stepData } } },
      } as unknown as Request;
      capturedConfig.beforeRedirect(req);
      return stepData;
    };

    it('keeps the details when the answer is No', () => {
      expect(run({ noticeLegallyValid: 'No', [detailsField]: 'some text' })).toEqual({
        noticeLegallyValid: 'No',
        [detailsField]: 'some text',
      });
    });

    it('clears the previously saved details when the answer changes to Yes', () => {
      expect(run({ noticeLegallyValid: 'Yes', [detailsField]: 'stale text' })).toEqual({
        noticeLegallyValid: 'Yes',
      });
    });
  });
});
