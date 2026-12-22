import { getTextLengthError } from '../../../../utils/fieldValidators';
import { flowConfig } from '../../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';
import { isValidMobilePhoneNumber } from '@utils/phoneNumber';

const journeyName = 'application';
const stepName = 'text-updates';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/textUpdates.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  fields: [
    {
      name: 'textUpdates',
      type: 'radio',
      required: true,
      isPageHeading: false,
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'questionTitle' },
      errorMessage: 'errors.textUpdates.required',
      options: [
        {
          value: 'Yes',
          translationKey: 'common:yes',
          subFields: {
            textUpdatesPhoneNumber: {
              name: 'textUpdatesPhoneNumber',
              type: 'text',
              maxLength: 16,
              required: true,
              errorMessage: 'errors.textUpdatesPhoneNumber.required',
              classes: 'govuk-input--width-10',
              translationKey: {
                label: 'options.yesTextBox.label',
              },
              validator: (value): boolean | string => {
                if (value && !isValidMobilePhoneNumber(value as string)) {
                  return 'errors.textUpdatesPhoneNumber.invalid';
                }
                const lengthError = getTextLengthError(value as string, 0, 16);
                return lengthError ? `errors.textUpdatesPhoneNumber.${lengthError}` : true;
              },
            },
          },
        },
        { value: 'No', translationKey: 'options.no.label' },
      ],
    },
  ],
  getInitialFormData: req => {
    const caseData: PTCaseData | undefined = req.session.ccdCase;
    const textUpdates: string | undefined =
      getFormDataString(req, 'text-updates', 'textUpdates') ?? caseData?.applicantContactPreferences?.contactByText;
    const textUpdatesPhoneNumber: string | undefined =
      getFormDataString(req, 'text-updates', 'textUpdates.textUpdatesPhoneNumber') ??
      caseData?.applicantContactPreferences?.textUpdatesPhoneNumber;

    return {
      ...(textUpdates && { textUpdates }),
      ...(textUpdatesPhoneNumber && { 'textUpdates.textUpdatesPhoneNumber': textUpdatesPhoneNumber }),
    };
  },
});

export function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  if (ccdCase?.applicantContactPreferences?.contactByText === 'Yes') {
    return Boolean(
      ccdCase?.applicantContactPreferences?.textUpdatesPhoneNumber &&
      isValidMobilePhoneNumber(ccdCase?.applicantContactPreferences?.textUpdatesPhoneNumber as string)
    );
  }
  return ccdCase?.applicantContactPreferences?.contactByText === 'No';
}
