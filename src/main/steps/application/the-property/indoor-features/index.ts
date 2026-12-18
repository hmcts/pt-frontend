import { getTextLengthError } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';

const journeyName = 'application';
const stepName = 'indoor-features';
const fieldName = 'indoorFeatures';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/indoorFeatures.njk`,
  showCancelButton: false,
  translationKeys: { pageTitle: 'pageTitle' },
  fields: [
    {
      name: 'indoorFeatures',
      type: 'character-count',
      maxLength: 500,
      required: false,
      isPageHeading: false,
      labelClasses: 'govuk-label--m',
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'questionTitle' },
      validator: (value): boolean | string => {
        const lengthError = getTextLengthError(value as string, 2, 500);
        return lengthError ? `errors.indoorFeatures.${lengthError}` : true;
      },
    },
  ],
  getInitialFormData: req => {
    const value = getFormDataString(req, stepName, fieldName) ?? req.session.ccdCase?.propertyDetails?.[fieldName];

    return {
      ...(value && { [fieldName]: value }),
    };
  },
});
