import { flowConfig } from '../../flow.config';

import { createFormStep, getFormData, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';
import { escapeWithLineBreaks } from 'steps/application/section-cya/cyaRow';

const journeyName = 'landlord-response';
const stepName = 'landlords-address';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/landlordsAddress.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  beforeRedirect: req => {
    const stepData = getFormData(req, stepName);

    if (stepData.landlordAddressCorrect === 'No') {
      return;
    }
    delete stepData['landlordAddressCorrect.addressLine1'];
    delete stepData['landlordAddressCorrect.addressLine2'];
    delete stepData['landlordAddressCorrect.postTown'];
    delete stepData['landlordAddressCorrect.county'];
    delete stepData['landlordAddressCorrect.postcode'];
    delete stepData['landlordAddressCorrect.country'];
  },

  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  extendGetContent: req => {
    const ccdCase = req.session.ccdCase;
    return {
      tenantLandlordAddressHtml: [
        ccdCase?.landlordDetails?.landlord?.addressLine1,
        ccdCase?.landlordDetails?.landlord?.addressLine2,
        ccdCase?.landlordDetails?.landlord?.postTown,
        ccdCase?.landlordDetails?.landlord?.county,
        ccdCase?.landlordDetails?.landlord?.postcode,
        ccdCase?.landlordDetails?.landlord?.country,
      ]
        .filter(Boolean)
        .map(line => escapeWithLineBreaks(line as string))
        .join('<br>'),
    };
  },
  fields: [
    {
      name: 'landlordAddressCorrect',
      type: 'radio',
      required: true,
      isPageHeading: false,
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'question' },
      errorMessage: 'errors.landlordAddressCorrect.required',
      options: [
        { value: 'Yes', translationKey: 'common:yes' },
        {
          value: 'No',
          translationKey: 'common:no',
          conditionalText: 'correctAddressHint',
          subFields: {
            addressLine1: {
              name: 'addressLine1',
              type: 'text',
              required: true,
              isPageHeading: false,
              classes: 'govuk-!-width-full',
              maxLength: 100,
              translationKey: { label: 'labels.addressLine1' },
              errorMessage: 'errors.addressLine1.required',
              attributes: {
                autocomplete: 'address-line1',
              },
              validator: (value): boolean | string => {
                if (value && String(value).length < 2) {
                  return 'errors.addressLine1.invalidMinLength';
                }
                if (value && String(value).length > 100) {
                  return 'errors.addressLine1.invalidMaxLength';
                }
                return true;
              },
            },
            addressLine2: {
              name: 'addressLine2',
              type: 'text',
              required: false,
              isPageHeading: false,
              classes: 'govuk-!-width-full',
              maxLength: 100,
              translationKey: { label: 'labels.addressLine2' },
              attributes: {
                autocomplete: 'address-line2',
              },
              validator: (value): boolean | string => {
                if (value && String(value).length < 2) {
                  return 'errors.addressLine2.invalidMinLength';
                }
                if (value && String(value).length > 100) {
                  return 'errors.addressLine2.invalidMaxLength';
                }
                return true;
              },
            },
            postTown: {
              name: 'postTown',
              type: 'text',
              required: true,
              isPageHeading: false,
              classes: 'govuk-!-width-two-thirds',
              maxLength: 100,
              translationKey: { label: 'labels.postTown' },
              errorMessage: 'errors.postTown.required',
              attributes: {
                autocomplete: 'address-level2',
              },
              validator: (value): boolean | string => {
                if (value && String(value).length < 2) {
                  return 'errors.postTown.invalidMinLength';
                }
                if (value && String(value).length > 100) {
                  return 'errors.postTown.invalidMaxLength';
                }
                return true;
              },
            },
            county: {
              name: 'county',
              type: 'text',
              required: false,
              isPageHeading: false,
              classes: 'govuk-!-width-two-thirds',
              maxLength: 100,
              translationKey: { label: 'labels.county' },
              attributes: {
                autocomplete: 'address-level1',
              },
              validator: (value): boolean | string => {
                if (value && String(value).length < 2) {
                  return 'errors.county.invalidMinLength';
                }
                if (value && String(value).length > 100) {
                  return 'errors.county.invalidMaxLength';
                }
                return true;
              },
            },
            postcode: {
              name: 'postcode',
              type: 'text',
              required: false,
              isPageHeading: false,
              maxLength: 16,
              attributes: {
                autocomplete: 'post-code',
              },
              classes: 'govuk-!-width-one-third',
              translationKey: { label: 'labels.postcode', hint: 'hints.postcode' },
              validator: (value): boolean | string => {
                if (value && String(value).length < 2) {
                  return 'errors.postcode.invalidMinLength';
                }
                if (value && String(value).length > 16) {
                  return 'errors.postcode.invalidMaxLength';
                }
                return true;
              },
            },
            country: {
              name: 'country',
              type: 'text',
              required: true,
              isPageHeading: false,
              classes: 'govuk-!-width-one-third',
              maxLength: 100,
              translationKey: { label: 'labels.country' },
              errorMessage: 'errors.country.required',
              attributes: {
                autocomplete: 'country',
              },
              validator: (value): boolean | string => {
                if (value && String(value).length < 2) {
                  return 'errors.country.invalidMinLength';
                }
                if (value && String(value).length > 100) {
                  return 'errors.country.invalidMaxLength';
                }
                return true;
              },
            },
          },
        },
      ],
    },
  ],
  getInitialFormData: req => {
    const caseData: PTCaseData | undefined = req.session.ccdCase;
    const landlordAddress = caseData?.landlordDetails?.landlord;

    const landlordAddressCorrect: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect') ??
      caseData?.landlordResponse?.landlordAddressCorrect;

    const addressLine1: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.addressLine1') ??
      landlordAddress?.addressLine1;

    const addressLine2: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.addressLine2') ??
      landlordAddress?.addressLine2;

    const postTown: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.postTown') ?? landlordAddress?.postTown;

    const county: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.county') ?? landlordAddress?.county;

    const postcode: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.postcode') ?? landlordAddress?.postcode;

    const country: string | null | undefined =
      getFormDataString(req, 'landlords-address', 'landlordAddressCorrect.country') ?? landlordAddress?.country;

    return {
      ...(landlordAddressCorrect && {
        landlordAddressCorrect,
      }),
      ...(landlordAddressCorrect === 'No' && {
        ...(addressLine1 && { 'landlordAddressCorrect.addressLine1': addressLine1 }),
        ...(addressLine2 && { 'landlordAddressCorrect.addressLine2': addressLine2 }),
        ...(postTown && { 'landlordAddressCorrect.postTown': postTown }),
        ...(county && { 'landlordAddressCorrect.county': county }),
        ...(postcode && { 'landlordAddressCorrect.postcode': postcode }),
        ...(country && { 'landlordAddressCorrect.country': country }),
      }),
    };
  },
});

// TODO: Once the landlord's address response is stored separately,
// update isAnswered to validate against the submitted address values
// rather than the existing landlord address.
function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const landlord = ccdCase?.landlordDetails?.landlord;

  if (ccdCase?.landlordResponse?.landlordAddressCorrect === 'No') {
    return Boolean(landlord?.addressLine1 && landlord?.postTown && landlord?.country);
  }

  return ccdCase?.landlordResponse?.landlordAddressCorrect === 'Yes';
}
