import type { Request } from 'express';

import { caseForThisRequest } from '../utils/dataMappingHelpers';

import { getFormDataString } from '@modules/steps';
import type { PTCaseData } from '@services/ccd/ccdCase.interface';

export function prepareLandlordResponseDataForSave(
  sectionId: string,
  req: Request,
  ccdCase: PTCaseData | undefined
): Record<string, unknown> {
  const saved = caseForThisRequest(req, ccdCase);

  switch (sectionId) {
    case 'yourResponse': {
      const details = saved?.landlordResponse;
      const decisionWithoutHearing =
        getFormDataString(req, 'hearing', 'decisionWithoutHearing') ?? details?.decisionWithoutHearing;

      return {
        landlordResponse: {
          landlordPhoneNumber:
            getFormDataString(req, 'your-phone-number', 'landlordPhoneNumber') ?? details?.landlordPhoneNumber,

          decisionWithoutHearing,

          decisionWithoutHearingReason:
            decisionWithoutHearing === 'No'
              ? (getFormDataString(req, 'hearing', 'decisionWithoutHearing.decisionWithoutHearingReason') ??
                details?.decisionWithoutHearingReason)
              : undefined,
        },
      };
    }
    default:
      return {};
  }
}
