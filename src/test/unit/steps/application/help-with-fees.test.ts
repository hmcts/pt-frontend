import type { Request } from 'express';
import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/review-submit-and-pay/tell-us-if-you-need-help/help-with-fees';

import { createFormStep } from '@modules/steps';
import { getFeeAmount } from '@services/fees/feeService';

jest.mock('@modules/steps', () => {
  const actual = jest.requireActual('@modules/steps');
  return { ...actual, createFormStep: jest.fn(actual.createFormStep) };
});
jest.mock('@services/fees/feeService', () => ({ getFeeAmount: jest.fn() }));
jest.mock('../../../../main/modules/steps/i18n', () => ({
  loadStepNamespace: jest.fn(),
  getStepTranslations: jest.fn(() => ({})),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

jest.mock('../../../../main/modules/i18n', () => ({
  getRequestLanguage: jest.fn(() => 'en'),
  getCommonTranslations: jest.fn(() => ({})),
}));

const CASE_REF = '1234123412341234';

describe('application help-with-fees step', () => {
  const nunjucksEnv = { render: jest.fn(() => '') } as unknown as Environment;
  const needHelpWithFeesField = 'needHelpWithFees';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const post = async (body: Record<string, unknown>): Promise<{ req: any; res: any }> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = { redirect: jest.fn(), render: jest.fn(), send: jest.fn(), locals: {} } as any;
    res.status = jest.fn(() => res);

    const req = {
      body,
      originalUrl: '/1234123412341234/help-with-fees',
      query: { lang: 'en' },
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: {} } },
      app: { locals: { nunjucksEnv } },
      i18n: { getResourceBundle: jest.fn(() => ({})) },
      res,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;

    if (!step.postController) {
      throw new Error('expected postController');
    }
    await step.postController.post(req, res, jest.fn());
    return { req, res };
  };

  beforeEach(() => {
    (getFeeAmount as jest.Mock).mockResolvedValue({ feeAmount: 100 });
  });

  it('looks up the application fee', async () => {
    await post({ action: 'continue', needHelpWithFees: 'Yes' });

    expect(getFeeAmount).toHaveBeenCalledWith(expect.anything(), 'APPLICATION_FEE');
  });

  it('saves the answer when Yes is selected', async () => {
    const { req } = await post({ action: 'continue', needHelpWithFees: 'Yes' });

    expect(req.session.formData[CASE_REF]['help-with-fees']).toStrictEqual({
      needHelpWithFees: 'Yes',
    });
  });

  it('returns the required error key when an answer is not selected', async () => {
    const { res } = await post({ action: 'continue', needHelpWithFees: '' });

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.render.mock.calls[0][1].errors).toEqual({ [needHelpWithFeesField]: 'errors.needHelpWithFees.required' });
  });

  describe('isAnswered', () => {
    const isAnswered = (ccdCase?: Record<string, unknown>): unknown =>
      step.isAnswered?.({ session: { ccdCase } } as unknown as Request);

    it('is not answered when nothing has been saved', () => {
      expect(isAnswered()).toBe(false);
      expect(isAnswered({})).toBe(false);
    });

    it('is answered when the saved answer is No', () => {
      expect(isAnswered({ helpWithFeesDetails: { needHelpWithFees: 'No' } })).toBe(true);
    });

    it('is answered when the saved answer is Yes', () => {
      expect(isAnswered({ helpWithFeesDetails: { needHelpWithFees: 'Yes' } })).toBe(true);
    });
  });

  describe('getInitialFormData', () => {
    const config = (createFormStep as jest.Mock).mock.calls[0][0];

    const getInitialFormData = (
      formData: Record<string, unknown> = {},
      helpWithFeesDetails?: Record<string, unknown>
    ): unknown =>
      config.getInitialFormData({
        params: { caseReference: CASE_REF },
        session: {
          formData: { [CASE_REF]: formData },
          ccdCase: { caseReference: CASE_REF, helpWithFeesDetails },
        },
      } as unknown as Request);

    it('returns nothing when the question has not been answered', () => {
      expect(getInitialFormData()).toEqual({});
      expect(getInitialFormData({}, { needHelpWithFees: null })).toEqual({});
    });

    it.each(['Yes', 'No'])('falls back to the saved case when the answer is %s', needHelpWithFees => {
      expect(getInitialFormData({}, { needHelpWithFees })).toEqual({ needHelpWithFees });
    });

    it('prefers form data over the saved case', () => {
      const formData = { 'help-with-fees': { needHelpWithFees: 'No' } };

      expect(getInitialFormData(formData, { needHelpWithFees: 'Yes' })).toEqual({ needHelpWithFees: 'No' });
    });
  });

  describe('beforeRedirect', () => {
    const config = (createFormStep as jest.Mock).mock.calls[0][0];

    const makeReq = (needHelpWithFees: string): Request =>
      ({
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'help-with-fees': { needHelpWithFees },
              'have-you-applied-for-help': { appliedForHelpWithFees: 'No' },
              'you-need-to-apply-for-help-with-fees': { referenceNumber: 'HWF-A1B-23C' },
            },
          },
          ccdCase: {
            caseReference: CASE_REF,
            helpWithFeesDetails: {
              needHelpWithFees: 'Yes',
              appliedForHelpWithFees: 'No',
              referenceNumber: 'HWF-A1B-23C',
            },
          },
        },
      }) as unknown as Request;

    it('clears the later answers when help is not needed', () => {
      const req = makeReq('No');

      config.beforeRedirect(req);

      expect(req.session.formData![CASE_REF]).toEqual({ 'help-with-fees': { needHelpWithFees: 'No' } });
      expect(req.session.ccdCase?.helpWithFeesDetails).toEqual({ needHelpWithFees: 'No' });
    });

    it('keeps the later answers when help is needed', () => {
      const req = makeReq('Yes');

      config.beforeRedirect(req);

      expect(req.session).toEqual(makeReq('Yes').session);
    });
  });
});
