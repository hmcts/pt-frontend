import { textAreaIsValidLength } from '../../../utils/fieldValidators';
import { flowConfig } from '../../flow.config';

import { createFormStep, getFormData, getFormDataString } from '@modules/steps';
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
  beforeRedirect: req => {
    const stepData = getFormData(req, stepName);
    if (stepData.decisionWithoutInspection !== 'No') {
      stepData['decisionWithoutInspection.decisionWithoutInspectionReason'] = '';
    }
  },
  fields: [
    {
      name: 'decisionWithoutInspection',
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
            decisionWithoutInspectionReason: {
              name: 'decisionWithoutInspectionReason',
              type: 'character-count' as const,
              maxLength: 500,
              required: true,
              errorMessage: 'errors.decisionWithoutInspectionReason.required',
              translationKey: {
                label: 'options.decisionWithoutInspectionReason.label',
                hint: 'options.decisionWithoutInspectionReason.hint',
              },
              validator: (value): boolean | string => {
                if (!textAreaIsValidLength(value as string)) {
                  return 'errors.decisionWithoutInspectionReason.invalidMaxLength';
                }

                if (value && String(value).length < 2) {
                  return 'errors.decisionWithoutInspectionReason.invalidMinLength';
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
    const decisionWithoutInspection: string | null | undefined =
      getFormDataString(req, 'inspection', 'decisionWithoutInspection') ??
      caseData?.landlordResponse?.decisionWithoutInspection;
    const decisionWithoutInspectionReason: string | null | undefined =
      getFormDataString(req, 'inspection', 'decisionWithoutInspection.decisionWithoutInspectionReason') ??
      caseData?.landlordResponse?.decisionWithoutInspectionReason;
    return {
      ...(decisionWithoutInspection && { decisionWithoutInspection }),
      ...(decisionWithoutInspection === 'No' &&
        decisionWithoutInspectionReason && {
          'decisionWithoutInspection.decisionWithoutInspectionReason': decisionWithoutInspectionReason,
        }),
    };
  },
});

function isAnswered(ccdCase: PTCaseData | undefined): boolean {
  const decisionWithoutInspection = ccdCase?.landlordResponse?.decisionWithoutInspection;
  const reason = ccdCase?.landlordResponse?.decisionWithoutInspectionReason;

  if (decisionWithoutInspection === 'Yes') {
    return true;
  }

  if (decisionWithoutInspection === 'No') {
    return Boolean(reason && reason.length >= 2 && reason.length <= 500);
  }

  return false;
}
