import type { Request } from 'express';

import { flowConfig } from '../../../../main/steps/landlord-response/flow.config';

const CASE_REF = '1234123412341234';

const makeReq = (
  applicationType?: string,
  answers: Record<string, Record<string, unknown>> = {},
  ccdCaseFields: Record<string, unknown> = {}
): Request =>
  ({
    params: { caseReference: CASE_REF },
    session: {
      ccdCase:
        applicationType === undefined && Object.keys(ccdCaseFields).length === 0
          ? undefined
          : { ...(applicationType !== undefined && { applicationType }), ...ccdCaseFields },
      formData: { [CASE_REF]: answers },
    },
  }) as unknown as Request;

const isShown = (stepName: string, req: Request) => flowConfig.steps[stepName].showCondition?.(req);

describe('landlord response flow config show conditions', () => {
  it('shows the served notice page for a section 13 application', () => {
    expect(isShown('served-notice-proposing-new-rent', makeReq('challengeRentIncrease'))).toBe(true);
  });

  it.each([['challengeExcessiveRent'], [undefined]])(
    'hides the served notice page when the application type is %s',
    type => {
      expect(isShown('served-notice-proposing-new-rent', makeReq(type))).toBe(false);
    }
  );

  it('shows the tenancy details upload page only when the landlord wants to respond', () => {
    const answer = (value?: string) =>
      makeReq(undefined, { 'review-tenancy-details': { respondToTenantAnswersAboutTenancyDetails: value } });

    expect(isShown('upload-evidence-tenancy-details', answer('Yes'))).toBe(true);
    expect(isShown('upload-evidence-tenancy-details', answer('No'))).toBe(false);
    expect(isShown('upload-evidence-tenancy-details', answer())).toBe(false);
  });

  it('shows the property details upload page only when the landlord wants to respond', () => {
    const answer = (value?: string) =>
      makeReq(undefined, { 'review-property-details': { respondToTenantAnswersAboutPropertyDetails: value } });

    expect(isShown('upload-evidence-property-details', answer('Yes'))).toBe(true);
    expect(isShown('upload-evidence-property-details', answer('No'))).toBe(false);
    expect(isShown('upload-evidence-property-details', answer())).toBe(false);
  });

  it('shows the proposed rent upload page only when the landlord does not agree', () => {
    const answer = (value?: string) =>
      makeReq(undefined, { 'review-proposed-rent': { agreeWithRentProposedByTenant: value } });

    expect(isShown('upload-evidence-proposed-rent', answer('No'))).toBe(true);
    expect(isShown('upload-evidence-proposed-rent', answer('Yes'))).toBe(false);
    expect(isShown('upload-evidence-proposed-rent', answer())).toBe(false);
  });

  it('shows the hardship page only when the rent increase causes hardship', () => {
    const withHardship = (value?: string) =>
      makeReq(
        undefined,
        {},
        value === undefined ? {} : { noticeOfRentIncreaseDetails: { rentIncreaseToCauseHardship: value } }
      );

    expect(isShown('hardship', withHardship('Yes'))).toBe(true);
    expect(isShown('hardship', withHardship('No'))).toBe(false);
    expect(isShown('hardship', withHardship())).toBe(false);
    expect(isShown('hardship', makeReq())).toBe(false);
  });

  it.each([
    ['Yes', true],
    ['No', true],
    [undefined, false],
  ])('shows the hardship page when the tenant answered the hardship question with %s: %s', (answer, expected) => {
    const req = {
      session: { ccdCase: { noticeOfRentIncreaseDetails: { rentIncreaseToCauseHardship: answer } } },
    } as unknown as Request;

    expect(isShown('hardship', req)).toBe(expected);
  });

  it('shows the hardship upload page only when the landlord wants to respond', () => {
    const answer = (value?: string) =>
      makeReq(undefined, { hardship: { respondToTribunalAboutTenantExperiencingHardshipAnswers: value } });

    expect(isShown('upload-evidence-hardship', answer('Yes'))).toBe(true);
    expect(isShown('upload-evidence-hardship', answer('No'))).toBe(false);
    expect(isShown('upload-evidence-hardship', answer())).toBe(false);
  });
});
