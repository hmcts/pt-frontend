import { getTextLengthError } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';

const journeyName = 'application';
const stepName = 'floor-plan-of-property';
const fieldName = 'propertyFloorPlanAvailable';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/floorPlanOfProperty.njk`,
  showCancelButton: false,
  fields: [
    {
      name: 'propertyFloorPlanAvailable',
      type: 'radio',
      required: true,
      isPageHeading: true,
      translationKey: { label: 'questionTitle' },
      errorMessage: 'errors.propertyFloorPlanAvailable.required',
      options: [
        { value: 'Yes', translationKey: 'common:yes' },
        {
          value: 'No',
          translationKey: 'common:no',
          subFields: {
            floorPlanManualDetails: {
              name: 'floorPlanManualDetails',
              type: 'character-count',
              maxLength: 500,
              required: false,
              translationKey: {
                label: 'options.floorPlanManualDetails.label',
                hint: 'options.floorPlanManualDetails.hint',
              },
              validator: (value): boolean | string => {
                const lengthError = getTextLengthError(value as string, 2, 500);
                return lengthError ? `errors.floorPlanManualDetails.${lengthError}` : true;
              },
            },
          },
        },
      ],
    },
  ],
  getInitialFormData: req => {
    const propertyDetails = req.session.ccdCase?.propertyDetails;
    const value = getFormDataString(req, stepName, fieldName) ?? propertyDetails?.[fieldName];
    const floorPlanManualDetails =
      getFormDataString(req, stepName, `${fieldName}.floorPlanManualDetails`) ??
      (value === 'No' ? propertyDetails?.floorPlanManualDetails : undefined);

    return {
      ...(value && { [fieldName]: value }),
      ...(floorPlanManualDetails && { [`${fieldName}.floorPlanManualDetails`]: floorPlanManualDetails }),
    };
  },
});
