import { getTextLengthError } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';
import { isValidPostcode } from '@utils/postcode';

const journeyName = 'application';
const stepName = 'property-address';
const fieldNames = ['addressLine1', 'addressLine2', 'postTown', 'county', 'postcode'] as const;

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/propertyAddress.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  fields: [
    {
      name: 'addressLine1',
      type: 'text',
      required: true,
      isPageHeading: false,
      classes: 'govuk-!-width-full',
      translationKey: { label: 'labels.addressLine1' },
      errorMessage: 'errors.addressLine1.required',
      attributes: {
        autocomplete: 'address-line1',
      },
      validator: (value): boolean | string => {
        if (value && String(value).length < 2) {
          return 'errors.addressLine1.invalid';
        }
        return true;
      },
    },
    {
      name: 'addressLine2',
      type: 'text',
      required: false,
      isPageHeading: false,
      classes: 'govuk-!-width-full',
      translationKey: { label: 'labels.addressLine2' },
      attributes: {
        autocomplete: 'address-line2',
      },
      validator: (value): boolean | string => {
        if (value && String(value).length < 2) {
          return 'errors.addressLine2.invalid';
        }
        return true;
      },
    },
    {
      name: 'postTown',
      type: 'text',
      required: true,
      isPageHeading: false,
      classes: 'govuk-!-width-two-thirds',
      translationKey: { label: 'labels.postTown' },
      errorMessage: 'errors.postTown.required',
      attributes: {
        autocomplete: 'address-level2',
      },
      validator: (value): boolean | string => {
        if (value && String(value).length < 2) {
          return 'errors.postTown.invalid';
        }
        return true;
      },
    },
    {
      name: 'county',
      type: 'text',
      required: false,
      isPageHeading: false,
      classes: 'govuk-!-width-two-thirds',
      translationKey: { label: 'labels.county' },
      attributes: {
        autocomplete: 'address-level1',
      },
      validator: (value): boolean | string => {
        if (value && String(value).length < 2) {
          return 'errors.county.invalid';
        }
        return true;
      },
    },
    {
      name: 'postcode',
      type: 'text',
      maxLength: 16,
      required: true,
      isPageHeading: false,
      classes: 'govuk-!-width-one-third',
      translationKey: { label: 'labels.postcode' },
      errorMessage: 'errors.postcode.required',
      attributes: {
        autocomplete: 'postal-code',
      },
      validator: (value): boolean | string => {
        if (value && !isValidPostcode(value as string)) {
          return 'errors.postcode.invalid';
        }
        const lengthError = getTextLengthError(value as string, 0, 16);
        return lengthError ? `errors.postcode.${lengthError}` : true;
      },
    },
  ],
  getInitialFormData: req => {
    const propertyDetails = req.session.ccdCase?.propertyDetails;

    return Object.fromEntries(
      fieldNames
        .map(fieldName => [fieldName, getFormDataString(req, stepName, fieldName) ?? propertyDetails?.[fieldName]])
        .filter(([, value]) => value)
    );
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const propertyDetails = ccdCase?.propertyDetails;
  return Boolean(propertyDetails?.addressLine1 && propertyDetails?.postTown && propertyDetails?.postcode);
}
