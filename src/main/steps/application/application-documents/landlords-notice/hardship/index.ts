import { textAreaIsValidLength } from '../../../../utils/fieldValidators';
import { flowConfig } from '../../../flow.config';

import { createFormStep, getFormData, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'application';
const stepName = 'hardship';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/hardship.njk`,
  showCancelButton: false,
  isAnswered: req => isAnswered(req.session.ccdCase),
  beforeRedirect: req => {
    const stepData = getFormData(req, stepName);

    if (stepData.rentIncreaseToCauseHardship !== 'Yes') {
      delete stepData['rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails'];
    }
  },
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  fields: [
    {
      name: 'rentIncreaseToCauseHardship',
      type: 'radio',
      required: true,
      isPageHeading: false,
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'questionTitle' },
      errorMessage: 'errors.rentIncreaseToCauseHardship.required',
      options: [
        {
          value: 'Yes',
          translationKey: 'common:yes',
          subFields: {
            rentIncreaseToCauseHardshipDetails: {
              name: 'rentIncreaseToCauseHardshipDetails',
              type: 'textarea',
              maxLength: 500,
              required: false,
              translationKey: {
                label: 'options.rentIncreaseToCauseHardshipDetails.label',
                hint: 'options.rentIncreaseToCauseHardshipDetails.hint',
              },
              validator: (value): boolean | string =>
                textAreaIsValidLength(value as string) ? true : 'errors.rentIncreaseToCauseHardshipDetails.invalid',
            },
          },
        },
        { value: 'No', translationKey: 'common:no' },
      ],
    },
  ],
  getInitialFormData: req => {
    const details = req.session.ccdCase?.noticeOfRentIncreaseDetails;
    const rentIncreaseToCauseHardship =
      getFormDataString(req, stepName, 'rentIncreaseToCauseHardship') ?? details?.rentIncreaseToCauseHardship;
    const rentIncreaseToCauseHardshipDetails =
      getFormDataString(req, stepName, 'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails') ??
      (rentIncreaseToCauseHardship === 'Yes' ? details?.rentIncreaseToCauseHardshipDetails : undefined);

    return {
      ...(rentIncreaseToCauseHardship && { rentIncreaseToCauseHardship }),
      ...(rentIncreaseToCauseHardshipDetails && {
        'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails': rentIncreaseToCauseHardshipDetails,
      }),
    };
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const rentIncreaseToCauseHardship = ccdCase?.noticeOfRentIncreaseDetails?.rentIncreaseToCauseHardship;
  return rentIncreaseToCauseHardship === 'Yes' || rentIncreaseToCauseHardship === 'No';
}
