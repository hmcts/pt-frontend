import { textAreaIsValidLength } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormDataString } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { PTCaseData } from '@services/ccd/ccdCase.interface';

const journeyName = 'landlord-response';
const stepName = 'inspection';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/inspection.njk`,
  isAnswered: req => isAnswered(req.session.ccdCase),
  showCancelButton: false,
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
    guidance: 'guidance',
  },
  fields: [
    {
      name: 'agreeToDecisionWithoutInspection',
      type: 'radio',
      required: true,
      isPageHeading: false,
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
            noDecisionWithoutInspectionReason: {
              name: 'noDecisionWithoutInspectionReason',
              type: 'character-count' as const,
              maxLength: 500,
              required: true,
              errorMessage: 'errors.noDecisionWithoutInspectionReason.required',
              translationKey: {
                label: 'options.noDecisionWithoutInspectionReason.label',
                hint: 'options.noDecisionWithoutInspectionReason.hint',
              },
              validator: (value): boolean | string => {
                if (!textAreaIsValidLength(value as string)) {
                  return 'errors.noDecisionWithoutInspectionReason.invalidMaxLength';
                }

                if (value && String(value).length < 2) {
                  return 'errors.noDecisionWithoutInspectionReason.invalidMinLength';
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
    const agreeToDecisionWithoutInspection: string | null | undefined =
      getFormDataString(req, 'inspection', 'agreeToDecisionWithoutInspection') ??
      caseData?.landlordResponse?.agreeToDecisionWithoutInspection;
    const noDecisionWithoutInspectionReason: string | null | undefined =
      getFormDataString(req, 'inspection', 'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason') ??
      caseData?.landlordResponse?.noDecisionWithoutInspectionReason;
    return {
      ...(agreeToDecisionWithoutInspection && { agreeToDecisionWithoutInspection }),
      ...(agreeToDecisionWithoutInspection === 'No' &&
        noDecisionWithoutInspectionReason && {
          'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': noDecisionWithoutInspectionReason,
        }),
    };
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const agreeToDecisionWithoutInspection = ccdCase?.landlordResponse?.agreeToDecisionWithoutInspection;
  const reason = ccdCase?.landlordResponse?.noDecisionWithoutInspectionReason;

  if (agreeToDecisionWithoutInspection === 'Yes') {
    return true;
  }

  if (agreeToDecisionWithoutInspection === 'No') {
    return Boolean(reason && reason.length >= 2 && reason.length <= 500);
  }

  return false;
}
