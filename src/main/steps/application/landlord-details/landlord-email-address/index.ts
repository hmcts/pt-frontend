import { getTextLengthError } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';
import { isValidEmail } from '@utils/email';

const journeyName = 'application';
const stepName = 'landlord-email-address';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/landlordEmailAddress.njk`,
  showCancelButton: false,
  translationKeys: {
    pageTitle: 'pageTitle',
  },
  fields: [
    {
      name: 'landlordEmailAddress',
      type: 'text',
      maxLength: 100,
      required: false,
      isPageHeading: true,
      labelClasses: 'govuk-label--l',
      classes: 'govuk-input--width-20',
      translationKey: { label: 'questionTitle', hint: 'questionHint' },
      errorMessage: 'errors.landlordEmailAddress.required',
      validator: (value): boolean | string => {
        if (value && !isValidEmail(value as string)) {
          return 'errors.landlordEmailAddress.invalid';
        }
        const lengthError = getTextLengthError(value as string, 0, 100);
        return lengthError ? `errors.landlordEmailAddress.${lengthError}` : true;
      },
    },
  ],
  getInitialFormData: req => {
    const caseData: PTCaseData | undefined = req.session.ccdCase;

    const landlordEmailAddress =
      getFormDataString(req, stepName, 'landlordEmailAddress') ?? caseData?.landlordDetails?.landlord?.emailAddress;

    return {
      ...(landlordEmailAddress && { landlordEmailAddress }),
    };
  },
});
