import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/review-submit-and-pay/submit-application/pay-fee';

const mockUpdateCase = jest.fn();

jest.mock('../../../../main/services/ccd/ccdApiClient', () => ({
  getCaseApi: jest.fn(() => ({ updateCase: mockUpdateCase })),
}));

jest.mock('../../../../main/services/fees/feeService', () => ({
  getFeeAmount: jest.fn().mockResolvedValue(47),
}));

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

describe('application pay-fee step', () => {
  const nunjucksEnv = { render: jest.fn(() => '') } as unknown as Environment;

  beforeEach(() => {
    mockUpdateCase.mockReset();
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const post = async (body: Record<string, unknown>, next = jest.fn()): Promise<any> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = { redirect: jest.fn(), render: jest.fn(), send: jest.fn(), locals: {} } as any;
    res.status = jest.fn(() => res);

    const req = {
      body,
      originalUrl: `/${CASE_REF}/pay-fee`,
      query: { lang: 'en' },
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: {} }, user: {}, ccdCase: { caseReference: BigInt(CASE_REF) } },
      app: { locals: { nunjucksEnv } },
      i18n: { getResourceBundle: jest.fn(() => ({})) },
      res,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;

    await step.postController!.post(req, res, next);
    return { res, next };
  };

  it('submits the application and goes to the confirmation', async () => {
    const { res } = await post({ action: 'continue' });

    expect(mockUpdateCase).toHaveBeenCalledTimes(1);
    expect(mockUpdateCase).toHaveBeenCalledWith(CASE_REF, {}, 'citizen-submit-application');
    expect(res.redirect).toHaveBeenCalledWith(303, `/${CASE_REF}/submission-confirmation`);
  });

  it('passes the error on and does not redirect when the submit fails', async () => {
    const error = new Error('CCD unavailable');
    mockUpdateCase.mockRejectedValueOnce(error);

    const { res, next } = await post({ action: 'continue' });

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
