import { flowConfig } from '../../../flow.config';

import { createFormStep } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { formatCaseReferenceForDisplay } from '@utils/caseReference';

const journeyName = 'application';
const stepName = 'submission-confirmation';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/submissionConfirmation.njk`,
  showCancelButton: false,
  isAnswered: () => false,
  translationKeys: {
    pageTitle: 'pageTitle',
    panelText: 'panelText',
  },
  fields: [],
  extendGetContent: async req => {
    const caseReference = formatCaseReferenceForDisplay(String(req.params.caseReference));
    return {
      caseReference,
    };
  },
});
