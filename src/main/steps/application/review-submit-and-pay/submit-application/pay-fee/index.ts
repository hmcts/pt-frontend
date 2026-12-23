import { flowConfig } from '../../../flow.config';

import { createFormStep } from '@modules/steps';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { getCaseApi } from '@services/ccd/ccdApiClient';
import { CITIZEN_SUBMIT_CASE } from '@services/ccd/ccdCase.interface';
import { getFeeAmount } from '@services/fees/feeService';
import { APPLICATION_FEE_CODE } from '@services/ptApi/ptApiClient';

const journeyName = 'application';
const stepName = 'pay-fee';

export const step: StepDefinition = createFormStep({
  stepName,
  journeyFolder: journeyName,
  stepDir: __dirname,
  flowConfig,
  customTemplate: `${__dirname}/payFee.njk`,
  showCancelButton: false,
  translationKeys: {
    pageTitle: 'pageTitle',
    heading: 'heading',
  },
  fields: [],
  extendGetContent: async req => {
    return {
      feeAmount: await getFeeAmount(req, APPLICATION_FEE_CODE),
    };
  },
  beforeRedirect: async req => {
    //TODO: need to decide where the citizen submit case event is called for users who are paying a fee by card
    // also when is the case moved into PENDING_CASE_ISSUED and CASE_ISSUED in the payment flow????

    //TODO: add the below in once fee and pay integration is enabled
    // const caseReference = String(req.params.caseReference);
    // const nextUrl = await startCardPayment(req, caseReference);
    // redirectToPaymentProvider(req.res!, nextUrl);

    const caseApi = getCaseApi(req.session.user);
    await caseApi.updateCase(String(req.params.caseReference), {}, CITIZEN_SUBMIT_CASE);
  },
});
