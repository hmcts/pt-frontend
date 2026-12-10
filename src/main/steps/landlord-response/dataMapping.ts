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
      const landlordAddressAnswer =
        getFormDataString(req, 'landlords-address', 'landlordAddressCorrect') ?? response?.landlordAddressCorrect;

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
          landlordAddressCorrect: landlordAddressAnswer,
          landlordAddress:
            landlordAddressAnswer === 'No'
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
        },
      };
    }
    default:
      return {};
  }
}
