import { getTextLengthError, textAreaIsValidLength } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'application';
const stepName = 'does-the-tenancy-include-other-facilities';
const fieldName = 'otherFacilitiesAvailable';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/doesTheTenancyIncludeOtherFacilities.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  fields: [
    {
      name: 'otherFacilitiesAvailable',
      type: 'radio',
      required: true,
      isPageHeading: true,
      legendClasses: 'govuk-fieldset__legend--l',
      translationKey: { label: 'questionTitle', hint: 'questionHint' },
      errorMessage: 'errors.otherFacilitiesAvailable.required',
      options: [
        {
          value: 'Yes',
          translationKey: 'common:yes',
          subFields: {
            otherFacilitiesDetails: {
              name: 'otherFacilitiesDetails',
              type: 'character-count',
              maxLength: 500,
              required: true,
              errorMessage: 'errors.otherFacilitiesDetails.required',
              translationKey: { label: 'options.otherFacilitiesDetails.label' },
              validator: (value): boolean | string => {
                const lengthError = getTextLengthError(value as string, 2, 500);
                return lengthError ? `errors.otherFacilitiesDetails.${lengthError}` : true;
              },
            },
          },
        },
        { value: 'No', translationKey: 'common:no' },
      ],
    },
  ],
  getInitialFormData: req => {
    const propertyDetails = req.session.ccdCase?.propertyDetails;
    const value = getFormDataString(req, stepName, fieldName) ?? propertyDetails?.[fieldName];
    const otherFacilitiesDetails =
      getFormDataString(req, stepName, `${fieldName}.otherFacilitiesDetails`) ??
      (value === 'Yes' ? propertyDetails?.otherFacilitiesDetails : undefined);

    return {
      ...(value && { [fieldName]: value }),
      ...(otherFacilitiesDetails && { [`${fieldName}.otherFacilitiesDetails`]: otherFacilitiesDetails }),
    };
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const propertyDetails = ccdCase?.propertyDetails;

  if (propertyDetails?.otherFacilitiesAvailable === 'Yes') {
    return Boolean(
      propertyDetails?.otherFacilitiesDetails && textAreaIsValidLength(propertyDetails.otherFacilitiesDetails)
    );
  }
  return propertyDetails?.otherFacilitiesAvailable === 'No';
}
