import { Application, NextFunction, Request, Response } from 'express';

import { oidcMiddleware } from '../middleware';

import { Logger } from '@modules/logger';
import { PAYMENT_OUTCOME_STEP, PAYMENT_RETURN_PATH, getPaymentOutcome } from '@services/payment/paymentService';
import { toCaseReference16 } from '@utils/caseReference';

const logger = Logger.getLogger('payment-return');

export default function (app: Application): void {
  app.get(
    `/:caseReference/${PAYMENT_RETURN_PATH}`,
    oidcMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      const caseReference = toCaseReference16(req.params.caseReference);
      if (!caseReference) {
        return res.redirect(303, '/');
      }

      try {
        const outcome = await getPaymentOutcome(req, caseReference);
        logger.info('Payment return', { caseReference, outcome });
        return res.redirect(303, `/${caseReference}/${PAYMENT_OUTCOME_STEP[outcome]}`);
      } catch (error) {
        return next(error);
      }
    }
  );
}
