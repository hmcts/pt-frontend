import { flowConfig } from '../../flow.config';

import { createFormStep, getFormData, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'landlord-response';
const stepName = 'hearing';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/hearing.njk`,
  isAnswered: req => isAnswered(req.session.ccdCase),
  showCancelButton: false,
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
    guidance: 'guidance',
  },
  beforeRedirect: req => {
    const stepData = getFormData(req, stepName);
    if (stepData.decisionWithoutHearing !== 'No') {
      stepData['decisionWithoutHearing.decisionWithoutHearingReason'] = '';
    }
  },
  fields: [
    {
      name: 'decisionWithoutHearing',
      type: 'radio',
      required: true,
      isPageHeading: true,
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'questionTitle' },
      options: [
        {
          value: 'Yes',
          translationKey: 'common:yes',
        },
        {
          value: 'No',
          translationKey: 'common:no',
          subFields: {
            decisionWithoutHearingReason: {
              name: 'decisionWithoutHearingReason',
              type: 'character-count' as const,
              maxLength: 500,
              required: true,
              errorMessage: 'errors.decisionWithoutHearingReason.required',
              translationKey: {
                label: 'options.decisionWithoutHearingReason.label',
              },
              validator: (value): boolean | string => {
                if (value && String(value).length > 500) {
                  return 'errors.decisionWithoutHearingReason.invalidMaxLength';
                }
                if (value && String(value).length < 2) {
                  return 'errors.decisionWithoutHearingReason.invalidMinLength';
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
    const decisionWithoutHearing: string | null | undefined =
      getFormDataString(req, 'hearing', 'decisionWithoutHearing') ?? caseData?.landlordResponse?.decisionWithoutHearing;
    const decisionWithoutHearingReason: string | null | undefined =
      getFormDataString(req, 'hearing', 'decisionWithoutHearing.decisionWithoutHearingReason') ??
      caseData?.landlordResponse?.decisionWithoutHearingReason;
    return {
      ...(decisionWithoutHearing && { decisionWithoutHearing }),
      ...(decisionWithoutHearing === 'No' &&
        decisionWithoutHearingReason && {
          'decisionWithoutHearing.decisionWithoutHearingReason': decisionWithoutHearingReason,
        }),
    };
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const decisionWithoutHearing = ccdCase?.landlordResponse?.decisionWithoutHearing;
  const reason = ccdCase?.landlordResponse?.decisionWithoutHearingReason;

  if (decisionWithoutHearing === 'Yes') {
    return true;
  }

  if (decisionWithoutHearing === 'No') {
    return Boolean(reason && reason.length >= 2 && reason.length <= 500);
  }

  return false;
}
