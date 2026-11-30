import { textAreaIsValidLength } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'application';
const stepName = 'what-repairs-landlord-responsibility';
const fieldName = 'landlordRepairsDetails';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/whatRepairsLandlordResponsibility.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  translationKeys: { pageTitle: 'pageTitle' },
  fields: [
    {
      name: 'landlordRepairsDetails',
      type: 'textarea',
      required: false,
      isPageHeading: true,
      labelClasses: 'govuk-label--l',
      translationKey: { label: 'pageTitle', hint: 'hint' },
      validator: (value): boolean | string => {
        if (value && String(value).length > 500) {
          return 'errors.landlordRepairsDetails.invalid';
        }
        return true;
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

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const landlordRepairsDetails = ccdCase?.propertyDetails?.landlordRepairsDetails;
  if (landlordRepairsDetails === undefined || typeof landlordRepairsDetails !== 'string') {
    return false;
  }
  return textAreaIsValidLength(landlordRepairsDetails);
}
