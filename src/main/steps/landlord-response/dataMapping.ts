import type { Request } from 'express';

import { caseForThisRequest } from '../utils/dataMappingHelpers';

import { getFormDataString } from '@modules/steps';
import type { PTCaseData } from '@services/ccd/ccdCase.interface';

const responseDescription = (
  answer: string | undefined,
  entered: string | undefined,
  saved: string | undefined,
  revealedBy = 'Yes'
): string | undefined => (answer === revealedBy ? (entered ?? saved) : '');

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
      const landlordAddressAnswer =
        getFormDataString(req, 'landlords-address', 'landlordAddressCorrect') ?? response?.landlordAddressCorrect;
      const proposedRentAnswer =
        getFormDataString(req, 'review-proposed-rent', 'agreeWithRentProposedByTenant') ??
        response?.agreeWithRentProposedByTenant;
      const hardshipAnswer =
        getFormDataString(req, 'hardship', 'respondToTribunalAboutTenantExperiencingHardshipAnswers') ??
        response?.respondToTribunalAboutTenantExperiencingHardshipAnswers;
      const decisionWithoutHearing =
        getFormDataString(req, 'hearing', 'decisionWithoutHearing') ?? response?.decisionWithoutHearing;
      const extraSupportAnswer =
        getFormDataString(req, 'extra-support', 'extraSupportRequired') ?? response?.extraSupportRequired;

      const agreeToDecisionWithoutInspection =
        getFormDataString(req, 'inspection', 'agreeToDecisionWithoutInspection') ??
        response?.agreeToDecisionWithoutInspection;
      return {
        landlordResponse: {
          landlordPhoneNumber:
            getFormDataString(req, 'your-phone-number', 'landlordPhoneNumber') ?? response?.landlordPhoneNumber,
          decisionWithoutHearing,
          decisionWithoutHearingReason:
            decisionWithoutHearing === 'No'
              ? (getFormDataString(req, 'hearing', 'decisionWithoutHearing.decisionWithoutHearingReason') ??
                response?.decisionWithoutHearingReason)
              : undefined,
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
          landlordAddressCorrect: landlordAddressAnswer,
          landlordAddress:
            landlordAddressAnswer === 'No' &&
            getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.addressLine1') &&
            getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.postTown') &&
            getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.country')
              ? {
                  addressLine1:
                    getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.addressLine1') ??
                    response?.landlordAddress?.addressLine1,
                  addressLine2:
                    getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.addressLine2') ??
                    response?.landlordAddress?.addressLine2,
                  postTown:
                    getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.postTown') ??
                    response?.landlordAddress?.postTown,
                  county:
                    getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.county') ??
                    response?.landlordAddress?.county,
                  postcode:
                    getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.postcode') ??
                    response?.landlordAddress?.postcode,
                  country:
                    getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.country') ??
                    response?.landlordAddress?.country,
                }
              : undefined,
          agreeWithRentProposedByTenant: proposedRentAnswer,
          landlordProposedRentAmountAndReasons: responseDescription(
            proposedRentAnswer,
            getFormDataString(
              req,
              'review-proposed-rent',
              'agreeWithRentProposedByTenant.landlordProposedRentAmountAndReasons'
            ),
            response?.landlordProposedRentAmountAndReasons,
            'No'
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
          extraSupportRequired: extraSupportAnswer,
          extraSupportRequiredDetails:
            extraSupportAnswer === 'Yes'
              ? (getFormDataString(req, 'extra-support', 'extraSupportRequired.extraSupportRequiredDetails') ??
                response?.extraSupportRequiredDetails)
              : '',
          respondToTribunalAboutTenantExperiencingHardshipAnswers: hardshipAnswer,
          tenantsAnswersExperiencingHardshipResponse: responseDescription(
            hardshipAnswer,
            getFormDataString(
              req,
              'hardship',
              'respondToTribunalAboutTenantExperiencingHardshipAnswers.tenantsAnswersExperiencingHardshipResponse'
            ),
            response?.tenantsAnswersExperiencingHardshipResponse
          ),
        },
      };
    }
    default:
      return {};
  }
}
