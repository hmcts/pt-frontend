import type { Request } from 'express';

import { landlordResponseSections } from './sections.config';
import type { LandlordResponseStepName } from './stepRegistry';

import { getFormData } from '@modules/steps';
import type { JourneyFlowConfig, StepConfig } from '@modules/steps/stepFlow.interface';

export const LANDLORD_RESPONSE_ROUTE = '/:caseReference/landlord-response';

export const flowConfig: JourneyFlowConfig = {
  basePath: LANDLORD_RESPONSE_ROUTE,
  journeyName: 'landlordResponse',
  useShowConditions: true,
  useSessionFormData: true,
  sections: landlordResponseSections,
  nonSectionStepOrder: ['task-list', 'transfer-case'],
  // First visible step of any section back-links to this hub step.
  hubStepName: 'task-list',
  steps: {
    'served-notice-proposing-new-rent': {
      showCondition: (req: Request) => req.session.ccdCase?.applicationType === 'challengeRentIncrease',
    },
    'upload-evidence-tenancy-details': {
      showCondition: (req: Request) =>
        getFormData(req, 'review-tenancy-details').respondToTenantAnswersAboutTenancyDetails === 'Yes',
    },
    'upload-evidence-property-details': {
      showCondition: (req: Request) =>
        getFormData(req, 'review-property-details').respondToTenantAnswersAboutPropertyDetails === 'Yes',
    },
    'upload-evidence-proposed-rent': {
      showCondition: (req: Request) => getFormData(req, 'review-proposed-rent').agreeWithRentProposedByTenant === 'No',
    },
    hardship: {
      showCondition: (req: Request) =>
        req.session.ccdCase?.noticeOfRentIncreaseDetails?.rentIncreaseToCauseHardship === 'Yes',
    },
    hardship: {
      showCondition: (req: Request) => {
        const rentIncreaseToCauseHardship =
          req.session.ccdCase?.noticeOfRentIncreaseDetails?.rentIncreaseToCauseHardship;
        return rentIncreaseToCauseHardship === 'Yes' || rentIncreaseToCauseHardship === 'No';
      },
    },
    'upload-evidence-hardship': {
      showCondition: (req: Request) =>
        getFormData(req, 'hardship').respondToTribunalAboutTenantExperiencingHardshipAnswers === 'Yes',
    },
  } satisfies Partial<Record<LandlordResponseStepName, StepConfig>>,
};
