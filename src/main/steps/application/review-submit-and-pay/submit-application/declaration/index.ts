import type { Request } from 'express';

import { flowConfig, isFeePayable } from '../../../flow.config';

import { createFormStep, getTranslationFunction } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { getCaseApi } from '@services/ccd/ccdApiClient';
import { CITIZEN_SUBMIT_CASE } from '@services/ccd/ccdCase.interface';

const journeyName = 'application';
const stepName = 'declaration';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/declaration.njk`,
  showCancelButton: false,
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  fields: [
    {
      name: 'declaration',
      type: 'checkbox',
      required: true,
      errorMessage: 'errors.declaration',
      translationKey: { label: 'checkbox.fieldLabel' },
      legendClasses: 'govuk-visually-hidden',
      options: [{ value: 'Yes', translationKey: 'checkbox.option' }],
    },
  ],
  extendGetContent: (req: Request) => {
    const t = getTranslationFunction(req);
    return { buttonLabel: isFeePayable(req) ? t('buttons.saveAndContinue') : t('buttons.submitApplication') };
  },
  // If fee not payable it submits the case, otherwise will be submitted after payment is successful
  beforeRedirect: async (req: Request) => {
    if (isFeePayable(req)) {
      return;
    }
    const caseApi = getCaseApi(req.session.user);
    await caseApi.updateCase(String(req.params.caseReference), {}, CITIZEN_SUBMIT_CASE);
  },
});
