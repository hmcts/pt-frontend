import type { Request } from 'express';

import { getFormDataString } from '@modules/steps/formBuilder/helpers';
import type { HelpWithFeesDetails } from '@services/ccd/ccdCase.interface';

export function getHelpWithFeesAnswers(req: Request, saved: HelpWithFeesDetails | undefined): HelpWithFeesDetails {
  const needHelpWithFees = getFormDataString(req, 'help-with-fees', 'needHelpWithFees') ?? saved?.needHelpWithFees;

  if (needHelpWithFees !== 'Yes') {
    return { needHelpWithFees: needHelpWithFees ?? undefined };
  }

  const appliedForHelpWithFees =
    getFormDataString(req, 'have-you-applied-for-help', 'appliedForHelpWithFees') ?? saved?.appliedForHelpWithFees;

  const enteredReference =
    appliedForHelpWithFees === 'Yes'
      ? getFormDataString(req, 'have-you-applied-for-help', 'appliedForHelpWithFees.referenceNumber')
      : getFormDataString(req, 'you-need-to-apply-for-help-with-fees', 'referenceNumber');

  const savedReference = appliedForHelpWithFees === saved?.appliedForHelpWithFees ? saved?.referenceNumber : '';

  return {
    needHelpWithFees,
    appliedForHelpWithFees,
    referenceNumber: enteredReference ?? savedReference,
  };
}
