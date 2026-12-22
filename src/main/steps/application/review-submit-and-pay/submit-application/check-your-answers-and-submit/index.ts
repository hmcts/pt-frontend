import type { Request } from 'express';

import { flowConfig } from '../../../flow.config';

import { SECTION_CYA_STEPS, buildCheckYourAnswersAndSubmitSections } from './buildCheckYourAnswersAndSubmitRows';

import { createFormStep, getTranslationFunction, loadStepNamespaces } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';

const journeyName = 'application';
const stepName = 'check-your-answers-and-submit';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/checkYourAnswersAndSubmit.njk`,
  showCancelButton: false,
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  fields: [],
  extendGetContent: async (req: Request) => {
    await loadStepNamespaces(req, SECTION_CYA_STEPS, journeyName);
    return { sections: buildCheckYourAnswersAndSubmitSections(req, getTranslationFunction(req)) };
  },
  beforeRedirect: async (req: Request) => {
    delete req.session.returnToCya;
  },
});
