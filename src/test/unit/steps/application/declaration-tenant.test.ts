import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/review-submit-and-pay/submit-application/declaration-tenant';

const mockUpdateCase = jest.fn();

jest.mock('../../../../main/services/ccd/ccdApiClient', () => ({
  getCaseApi: jest.fn(() => ({ updateCase: mockUpdateCase })),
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

describe('application declaration-tenant step', () => {
  const nunjucksEnv = { render: jest.fn(() => '') } as unknown as Environment;

  beforeEach(() => {
    mockUpdateCase.mockReset();
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const post = async (body: Record<string, unknown>, ccdCase: Record<string, unknown> = {}): Promise<any> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = { redirect: jest.fn(), render: jest.fn(), send: jest.fn(), locals: {} } as any;
    res.status = jest.fn(() => res);

    const req = {
      body,
      originalUrl: `/${CASE_REF}/declaration-tenant`,
      query: { lang: 'en' },
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: {} }, user: {}, ccdCase: { caseReference: BigInt(CASE_REF), ...ccdCase } },
      app: { locals: { nunjucksEnv } },
      i18n: { getResourceBundle: jest.fn(() => ({})) },
      res,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;

    await step.postController!.post(req, res, jest.fn());
    return res;
  };

  it('does not submit when the checkbox is not ticked', async () => {
    const res = await post({ action: 'continue' });

    expect(mockUpdateCase).not.toHaveBeenCalled();
    expect(res.redirect).not.toHaveBeenCalled();
    expect(res.render).toHaveBeenCalled();
  });

  it('does not call CCD and goes to pay fee when the fee is payable', async () => {
    const res = await post({ action: 'continue', declaration: 'Yes' });

    expect(mockUpdateCase).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(303, `/${CASE_REF}/pay-fee`);
  });

  it('submits the application and goes to the confirmation when a help with fees reference exists', async () => {
    const res = await post(
      { action: 'continue', declaration: 'Yes' },
      { helpWithFeesDetails: { referenceNumber: 'HWF-A1B-23C' } }
    );
    expect(mockUpdateCase).toHaveBeenCalledTimes(1);

    expect(mockUpdateCase).toHaveBeenCalledWith(CASE_REF, {}, 'citizen-submit-application');
    expect(res.redirect).toHaveBeenCalledWith(303, `/${CASE_REF}/submission-confirmation`);
  });
});
