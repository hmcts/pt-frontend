import type { Request } from 'express';
import type { TFunction } from 'i18next';

import { buildSectionCyaRows as buildLandlordsNoticeRows } from '../../../application-documents/landlords-notice/check-your-answers-landlords-notice/buildSectionCyaRows';
import { buildSectionCyaRows as buildTenancyAgreementRows } from '../../../application-documents/your-tenancy-agreement/check-your-answers-your-tenancy-agreement/buildSectionCyaRows';
import { buildSectionCyaRows as buildInspectionAndHearingRows } from '../../../inspection-and-hearing/check-your-answers-inspection-and-hearing/buildSectionCyaRows';
import { buildSectionCyaRows as buildLandlordDetailsRows } from '../../../landlord-details/check-your-answers-landlord-details/buildSectionCyaRows';
import type { SummaryListRow } from '../../../section-cya/cyaRow';
import { buildSectionCyaRows as buildExtraSupportRows } from '../../../support-for-health-conditions/check-your-answers-extra-support/buildSectionCyaRows';
import { buildSectionCyaRows as buildTenantDetailsRows } from '../../../tenant-details/check-your-answers-tenant-details/buildSectionCyaRows';
import { buildSectionCyaRows as buildThePropertyRows } from '../../../the-property/check-your-answers-the-property/buildSectionCyaRows';
import { buildSectionCyaRows as buildTheRentRows } from '../../../the-rent/check-your-answers-the-rent/buildSectionCyaRows';
import { buildSectionCyaRows as buildContactPreferencesRows } from '../../../your-application/contact-preferences/check-your-answers-contact-preferences/buildSectionCyaRows';
import { buildSectionCyaRows as buildHelpWithFeesRows } from '../../tell-us-if-you-need-help/check-your-answers-help-with-fees/buildSectionCyaRows';

import { getStepTranslationPath, getTranslationFunction } from '@modules/steps';

export const SECTION_CYA_STEPS = [
  'check-your-answers-contact-preferences',
  'check-your-answers-tenant-details',
  'check-your-answers-landlord-details',
  'check-your-answers-landlords-notice',
  'check-your-answers-your-tenancy-agreement',
  'check-your-answers-the-rent',
  'check-your-answers-the-property',
  'check-your-answers-inspection-and-hearing',
  'check-your-answers-extra-support',
  'check-your-answers-help-with-fees',
];

export type CheckYourAnswersSection = {
  heading: string;
  rows: SummaryListRow[];
};

export function buildCheckYourAnswersAndSubmitSections(req: Request, t: TFunction): CheckYourAnswersSection[] {
  // Each section's rows use that section's own CYA translations
  const tSection = (stepName: string): TFunction =>
    getTranslationFunction(req, [getStepTranslationPath(stepName, 'application'), 'common']);

  const sections: CheckYourAnswersSection[] = [];

  sections.push({
    heading: t('sections.contactPreferences'),
    rows: buildContactPreferencesRows(req, tSection('check-your-answers-contact-preferences')),
  });

  sections.push({
    heading: t('sections.tenantDetails'),
    rows: buildTenantDetailsRows(req, tSection('check-your-answers-tenant-details')),
  });

  sections.push({
    heading: t('sections.landlordDetails'),
    rows: buildLandlordDetailsRows(req, tSection('check-your-answers-landlord-details')),
  });

  sections.push({
    heading: t('sections.applicationDocuments'),
    rows: [
      ...buildLandlordsNoticeRows(req, tSection('check-your-answers-landlords-notice')),
      ...buildTenancyAgreementRows(req, tSection('check-your-answers-your-tenancy-agreement')),
    ],
  });

  sections.push({
    heading: t('sections.theRent'),
    rows: buildTheRentRows(req, tSection('check-your-answers-the-rent')),
  });

  sections.push({
    heading: t('sections.theProperty'),
    rows: buildThePropertyRows(req, tSection('check-your-answers-the-property')),
  });

  sections.push({
    heading: t('sections.inspectionAndHearing'),
    rows: buildInspectionAndHearingRows(req, tSection('check-your-answers-inspection-and-hearing')),
  });

  sections.push({
    heading: t('sections.supportForHealthConditions'),
    rows: buildExtraSupportRows(req, tSection('check-your-answers-extra-support')),
  });

  sections.push({
    heading: t('sections.helpWithFees'),
    rows: buildHelpWithFeesRows(req, tSection('check-your-answers-help-with-fees')),
  });

  return sections;
}
