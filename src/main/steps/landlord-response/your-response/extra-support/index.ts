import { getTooShortErrorIfUnderMinimumCharacters, textAreaIsValidLength } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormData, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import type { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'landlord-response';
const stepName = 'extra-support';

const EXTRA_SUPPORT_REQUIRED = 'extraSupportRequired';
const EXTRA_SUPPORT_DETAILS = 'extraSupportRequiredDetails';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/extraSupport.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  beforeRedirect: req => {
    const stepData = getFormData(req, stepName);
    if (stepData[EXTRA_SUPPORT_REQUIRED] !== 'Yes') {
      stepData[`${EXTRA_SUPPORT_REQUIRED}.${EXTRA_SUPPORT_DETAILS}`] = '';
    }
  },
  fields: [
    {
      name: EXTRA_SUPPORT_REQUIRED,
      type: 'radio',
      required: true,
      isPageHeading: false,
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'questionTitle' },
      errorMessage: `errors.${EXTRA_SUPPORT_REQUIRED}.required`,
      options: [
        {
          value: 'Yes',
          translationKey: 'common:yes',
          subFields: {
            [EXTRA_SUPPORT_DETAILS]: {
              name: EXTRA_SUPPORT_DETAILS,
              type: 'textarea',
              required: true,
              labelClasses: 'govuk-label--s',
              translationKey: { label: 'details.label' },
              errorMessage: `errors.${EXTRA_SUPPORT_DETAILS}.required`,
              validator: (value): boolean | string =>
                textAreaIsValidLength(value as string)
                  ? getTooShortErrorIfUnderMinimumCharacters(value, EXTRA_SUPPORT_DETAILS)
                  : `errors.${EXTRA_SUPPORT_DETAILS}.invalid`,
            },
          },
        },
        { value: 'No', translationKey: 'options.no' },
      ],
    },
  ],
  getInitialFormData: req => {
    const saved = req.session.ccdCase?.landlordResponse;
    const answer = getFormDataString(req, stepName, EXTRA_SUPPORT_REQUIRED) ?? saved?.[EXTRA_SUPPORT_REQUIRED];
    const details =
      getFormDataString(req, stepName, `${EXTRA_SUPPORT_REQUIRED}.${EXTRA_SUPPORT_DETAILS}`) ??
      (answer === 'Yes' ? saved?.[EXTRA_SUPPORT_DETAILS] : undefined);

    return {
      ...(answer && { [EXTRA_SUPPORT_REQUIRED]: answer }),
      ...(details && { [`${EXTRA_SUPPORT_REQUIRED}.${EXTRA_SUPPORT_DETAILS}`]: details }),
    };
  },
});

export function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const response = ccdCase?.landlordResponse;
  if (response?.[EXTRA_SUPPORT_REQUIRED] === 'Yes') {
    return Boolean(response[EXTRA_SUPPORT_DETAILS]);
  }
  return response?.[EXTRA_SUPPORT_REQUIRED] === 'No';
}
