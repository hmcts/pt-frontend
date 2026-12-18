import { getTextLengthError, textAreaIsValidLength } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'application';
const stepName = 'do-you-share-the-property-with-landlord';
const fieldName = 'sharePropertyWithLandlord';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/doYouShareThePropertyWithLandlord.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  fields: [
    {
      name: 'sharePropertyWithLandlord',
      type: 'radio',
      required: true,
      isPageHeading: true,
      legendClasses: 'govuk-fieldset__legend--l',
      translationKey: { label: 'questionTitle', hint: 'questionHint' },
      errorMessage: 'errors.sharePropertyWithLandlord.required',
      options: [
        {
          value: 'Yes',
          translationKey: 'common:yes',
          subFields: {
            sharePropertyWithLandlordDetails: {
              name: 'sharePropertyWithLandlordDetails',
              type: 'character-count',
              maxLength: 500,
              required: true,
              errorMessage: 'errors.sharePropertyWithLandlordDetails.required',
              translationKey: { label: 'options.sharePropertyWithLandlordDetails.label' },
              validator: (value): boolean | string => {
                const lengthError = getTextLengthError(value as string, 2, 500);
                return lengthError ? `errors.sharePropertyWithLandlordDetails.${lengthError}` : true;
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
    const sharePropertyWithLandlordDetails =
      getFormDataString(req, stepName, `${fieldName}.sharePropertyWithLandlordDetails`) ??
      (value === 'Yes' ? propertyDetails?.sharePropertyWithLandlordDetails : undefined);

    return {
      ...(value && { [fieldName]: value }),
      ...(sharePropertyWithLandlordDetails && {
        [`${fieldName}.sharePropertyWithLandlordDetails`]: sharePropertyWithLandlordDetails,
      }),
    };
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const propertyDetails = ccdCase?.propertyDetails;

  if (propertyDetails?.sharePropertyWithLandlord === 'Yes') {
    return Boolean(
      propertyDetails?.sharePropertyWithLandlordDetails &&
      textAreaIsValidLength(propertyDetails.sharePropertyWithLandlordDetails)
    );
  }
  return propertyDetails?.sharePropertyWithLandlord === 'No';
}
