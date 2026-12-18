import type { Request } from 'express';

import { getValidatedCase } from './section-cya/cyaRow';
import { applicationSections } from './sections.config';
import type { ApplicationStepName } from './stepRegistry';

import { getFormData } from '@modules/steps';
import type { JourneyFlowConfig, StepConfig } from '@modules/steps/stepFlow.interface';

export const APPLICATION_ROUTE = '/:caseReference';

export const flowConfig: JourneyFlowConfig = {
  basePath: APPLICATION_ROUTE,
  journeyName: 'application',
  useShowConditions: true,
  useSessionFormData: true,
  sections: applicationSections,
  nonSectionStepOrder: ['task-list', 'delete-application-confirmation', 'delete-application-success'],
  // First visible step of any section back-links to this hub step.
  hubStepName: 'task-list',
  steps: {
    'upload-floor-plan-of-property': {
      showCondition: (req: Request) => getFormData(req, 'floor-plan-of-property').propertyFloorPlanAvailable === 'Yes',
    },
    'upload-tenancy-agreement': {
      showCondition: (req: Request) => getFormData(req, 'have-tenancy-agreement').copyOfTenancyAgreement === 'Yes',
    },
    'upload-landlords-notice': {
      showCondition: (req: Request) =>
        getFormData(req, 'have-landlords-notice').receivedLandlordNoticeProposingNewRent === 'Yes',
    },
    'upload-evidence-notice-not-legally-valid': {
      showCondition: (req: Request) => getFormData(req, 'your-notice-proposing-a-new-rent').noticeLegallyValid === 'No',
    },
    'upload-evidence-experience-hardship': {
      showCondition: (req: Request) => getFormData(req, 'hardship').rentIncreaseToCauseHardship === 'Yes',
    },
    'upload-evidence-improvements-or-repairs': {
      showCondition: (req: Request) =>
        getFormData(req, 'repairs-and-improvements').anyTenantsMadePropertyRepairs === 'Yes',
    },
    'council-tax-frequency': {
      showCondition: (req: Request) => getFormData(req, 'rent-includes-council-tax').rentIncludesCouncilTax === 'Yes',
    },
    'utilities-paid-frequency': {
      showCondition: (req: Request) =>
        getFormData(req, 'rent-inclusive-of-utility-charges').rentInclusiveOfUtilityCharges === 'Yes',
    },
    'other-household-management-charges-details': {
      showCondition: (req: Request) =>
        getFormData(req, 'other-household-management-charges').anyOtherHouseholdManagementCharges === 'Yes',
    },
    'additional-rental-service-charges-vary': {
      showCondition: (req: Request) =>
        getFormData(req, 'other-household-management-charges').anyOtherHouseholdManagementCharges === 'Yes',
    },
    'pay-fee': {
      showCondition: (req: Request) => isFeePayable(req),
    },
    'submission-confirmation': {
      preventBack: true,
    },
    'landlord-representative-details': {
      showCondition: (req: Request) => hasLandlordRepresentative(req),
    },
    'landlord-representative-address': {
      showCondition: (req: Request) => hasLandlordRepresentative(req),
    },
    'landlord-representative-email-address': {
      showCondition: (req: Request) => hasLandlordRepresentative(req),
    },
    'landlord-representative-phone-number': {
      showCondition: (req: Request) => hasLandlordRepresentative(req),
    },
    'have-you-applied-for-help': {
      showCondition: (req: Request) => needsHelpWithFees(req),
    },
    'you-need-to-apply-for-help-with-fees': {
      showCondition: (req: Request) => needsHelpWithFees(req) && hasNotAppliedForHelpWithFees(req),
    },
    'submission-confirmation': { preventBack: true },
    'delete-application-success': { preventBack: true },
  } satisfies Partial<Record<ApplicationStepName, StepConfig>>,
};

function hasLandlordRepresentative(req: Request): boolean {
  return getFormData(req, 'landlord-has-representative').landlordHasRepresentative === 'Yes';
}

function needsHelpWithFees(req: Request): boolean {
  return getFormData(req, 'help-with-fees').needHelpWithFees === 'Yes';
}

function hasNotAppliedForHelpWithFees(req: Request): boolean {
  return getFormData(req, 'have-you-applied-for-help').appliedForHelpWithFees === 'No';
}

// The fee is not payable once a Help with Fees reference has been provided.
export function isFeePayable(req: Request): boolean {
  return !getValidatedCase(req)?.helpWithFeesDetails?.referenceNumber;
}
