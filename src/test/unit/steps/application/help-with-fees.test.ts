import type { Request } from 'express';
import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/review-submit-and-pay/tell-us-if-you-need-help/help-with-fees';

import { getFee } from '@services/fees/feeService';

jest.mock('@services/fees/feeService', () => ({ getFee: jest.fn() }));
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
    (getFee as jest.Mock).mockResolvedValue({ feeAmount: 100 });
  });

  it('looks up the application fee', async () => {
    await post({ action: 'continue', needHelpWithFees: 'Yes' });

    expect(getFee).toHaveBeenCalledWith(expect.anything(), 'APPLICATION_FEE');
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
});
