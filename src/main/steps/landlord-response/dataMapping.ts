import type { Request } from 'express';

import { caseForThisRequest } from '../utils/dataMappingHelpers';

import { getFormDataString } from '@modules/steps';
import type { PTCaseData } from '@services/ccd/ccdCase.interface';

const responseDescription = (
  answer: string | undefined,
  entered: string | undefined,
  saved: string | undefined
): string | undefined => (answer === 'Yes' ? (entered ?? saved) : '');

export function prepareLandlordResponseDataForSave(
  sectionId: string,
  req: Request,
  ccdCase: PTCaseData | undefined
): Record<string, unknown> {
  const saved = caseForThisRequest(req, ccdCase);

  switch (sectionId) {
    case 'yourResponse': {
      const response = saved?.landlordResponse;
      const tenancyAnswer =
        getFormDataString(req, 'review-tenancy-details', 'respondToTenantAnswersAboutTenancyDetails') ??
        response?.respondToTenantAnswersAboutTenancyDetails;
      const propertyAnswer =
        getFormDataString(req, 'review-property-details', 'respondToTenantAnswersAboutPropertyDetails') ??
        response?.respondToTenantAnswersAboutPropertyDetails;

      const agreeToDecisionWithoutInspection =
        getFormDataString(req, 'inspection', 'agreeToDecisionWithoutInspection') ??
        response?.agreeToDecisionWithoutInspection;
      return {
        landlordResponse: {
          landlordPhoneNumber:
            getFormDataString(req, 'your-phone-number', 'landlordPhoneNumber') ?? response?.landlordPhoneNumber,
          respondToTenantAnswersAboutTenancyDetails: tenancyAnswer,
          respondToTenantAnswersAboutTenancyDetailsDescription: responseDescription(
            tenancyAnswer,
            getFormDataString(
              req,
              'review-tenancy-details',
              'respondToTenantAnswersAboutTenancyDetails.respondToTenantAnswersAboutTenancyDetailsDescription'
            ),
            response?.respondToTenantAnswersAboutTenancyDetailsDescription
          ),
          respondToTenantAnswersAboutPropertyDetails: propertyAnswer,
          respondToTenantAnswersAboutPropertyDetailsDescription: responseDescription(
            propertyAnswer,
            getFormDataString(
              req,
              'review-property-details',
              'respondToTenantAnswersAboutPropertyDetails.respondToTenantAnswersAboutPropertyDetailsDescription'
            ),
            response?.respondToTenantAnswersAboutPropertyDetailsDescription
          ),
          agreeToDecisionWithoutInspection,

          noDecisionWithoutInspectionReason:
            agreeToDecisionWithoutInspection === 'No'
              ? (getFormDataString(
                  req,
                  'inspection',
                  'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason'
                ) ?? response?.noDecisionWithoutInspectionReason)
              : undefined,
        },
      };
    }
    default:
      return {};
  }
}
