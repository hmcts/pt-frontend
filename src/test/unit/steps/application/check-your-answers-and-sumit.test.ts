import type { Request, Response } from 'express';
import type { TFunction } from 'i18next';
import type { Environment } from 'nunjucks';

import { step } from '../../../../main/steps/application/review-submit-and-pay/submit-application/check-your-answers-and-submit';
import { buildCheckYourAnswersAndSubmitSections } from '../../../../main/steps/application/review-submit-and-pay/submit-application/check-your-answers-and-submit/buildCheckYourAnswersAndSubmitRows';

import { type GetController, loadStepNamespaces } from '@modules/steps';

jest.mock('@modules/steps/i18n', () => ({
  ...jest.requireActual('@modules/steps/i18n'),
  loadStepNamespace: jest.fn(),
  loadStepNamespaces: jest.fn(),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

const CASE_REF = '1234123412341234';
const t = ((key: string) => key) as unknown as TFunction;

describe('buildCheckYourAnswersAndSubmitSections', () => {
  it('returns the sections in the tasklist order', () => {
    const req = { params: { caseReference: CASE_REF }, session: {} } as unknown as Request;

    expect(buildCheckYourAnswersAndSubmitSections(req, t).map(section => section.heading)).toEqual([
      'sections.contactPreferences',
      'sections.tenantDetails',
      'sections.landlordDetails',
      'sections.applicationDocuments',
      'sections.theRent',
      'sections.theProperty',
      'sections.inspectionAndHearing',
      'sections.supportForHealthConditions',
      'sections.helpWithFees',
    ]);
  });
});

describe('application check-your-answers-and-submit step', () => {
  const nunjucksEnv = { render: jest.fn(() => '') } as unknown as Environment;

  const buildReq = () =>
    ({
      body: { action: 'continue' },
      originalUrl: `/${CASE_REF}/check-your-answers-and-submit`,
      query: { lang: 'en' },
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: {} }, user: {} },
      app: { locals: { nunjucksEnv } },
      i18n: { getResourceBundle: jest.fn(() => ({})) },
    }) as unknown as Request;

  it('loads the section translations and shows every section on GET', async () => {
    const req = buildReq();
    const res = { render: jest.fn(), locals: {} } as unknown as Response;

    await (step.getController as () => GetController)().get(req, res);

    const [, content] = (res.render as jest.Mock).mock.calls[0];
    expect(loadStepNamespaces).toHaveBeenCalledWith(
      req,
      expect.arrayContaining(['check-your-answers-the-rent']),
      'application'
    );
    expect(content.sections).toHaveLength(9);
  });

  it('goes to the declaration on POST', async () => {
    const req = buildReq();
    const res = { redirect: jest.fn(), render: jest.fn(), send: jest.fn(), locals: {} } as unknown as Response;

    await step.postController!.post(req, res, jest.fn());

    expect(res.redirect).toHaveBeenCalledWith(303, `/${CASE_REF}/declaration-tenant`);
  });
});
