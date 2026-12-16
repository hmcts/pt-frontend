import { flowConfig } from '../../../flow.config';
import { getValidatedCase } from '../../../section-cya/cyaRow';
import { getHelpWithFeesAnswers } from '../check-your-answers-help-with-fees/helpWithFeesAnswers';

import { createFormStep, getFormDataString, getScopedFormData } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { getFee } from '@services/fees/feeService';
import { APPLICATION_FEE_CODE } from '@services/ptApi/ptApiClient';

const journeyName = 'application';
const stepName = 'help-with-fees';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/helpWithFees.njk`,
  showCancelButton: false,
  isAnswered: req => Boolean(req.session?.ccdCase?.helpWithFeesDetails?.needHelpWithFees),
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  fields: [
    {
      name: 'needHelpWithFees',
      type: 'radio',
      required: true,
      isPageHeading: false,
      legendClasses: 'govuk-fieldset__legend--m',
      translationKey: { label: 'needHelpWithFees' },
      errorMessage: 'errors.needHelpWithFees.required',
      options: [
        { value: 'Yes', translationKey: 'hwfYes' },
        { value: 'No', translationKey: 'hwfNo' },
      ],
    },
  ],
  extendGetContent: async req => {
    const feeDetails = await getFee(req, APPLICATION_FEE_CODE);
    const feeAmount = feeDetails.feeAmount;
    return {
      feeAmount,
    };
  },
  getInitialFormData: req => {
    const { needHelpWithFees } = getHelpWithFeesAnswers(req, getValidatedCase(req)?.helpWithFeesDetails);
    return { ...(needHelpWithFees && { needHelpWithFees }) };
  },
  beforeRedirect: req => {
    if (getFormDataString(req, stepName, 'needHelpWithFees') !== 'No') {
      return;
    }

    const formData = getScopedFormData(req);
    delete formData['have-you-applied-for-help'];
    delete formData['you-need-to-apply-for-help-with-fees'];

    const savedCase = getValidatedCase(req);
    if (savedCase) {
      savedCase.helpWithFeesDetails = { needHelpWithFees: 'No' };
    }
  },
});
