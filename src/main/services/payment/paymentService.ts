import config from 'config';
import type { Request, Response } from 'express';

import { getRequestLanguage } from '@modules/i18n';
import { Logger } from '@modules/logger';
import { getPtApi } from '@services/ptApi/ptApiClient';
import { isSecureTransport } from '@utils/environment';

const logger = Logger.getLogger('payment-service');

export const PAYMENT_RETURN_PATH = 'payment-return';

export type PaymentOutcome = 'success' | 'failed' | 'incomplete';

export const PAYMENT_OUTCOME_STEP: Record<PaymentOutcome, string> = {
  success: 'submission-confirmation',
  failed: 'payment-failed', // TODO: this view needs to be created and added to the stepRegistry etc - screen design and copy needed
  incomplete: 'pay-fee',
};

const buildReturnUrl = (req: Request, caseReference: string): string => {
  const secure = isSecureTransport();
  const protocol = secure ? 'https://' : 'http://';
  const port = secure ? '' : `:${config.get('port')}`;
  return `${protocol}${req.res!.locals.host}${port}/${caseReference}/${PAYMENT_RETURN_PATH}`;
};

export const startCardPayment = async (req: Request, caseReference: string): Promise<string> => {
  const ptApi = getPtApi(req.session.user);

  const { serviceRequestReference } = await ptApi.requestApplicationFee(caseReference);
  const { paymentReference, nextUrl } = await ptApi.createCardPayment(serviceRequestReference, {
    language: getRequestLanguage(req),
    returnUrl: buildReturnUrl(req, caseReference),
  });

  req.session.payment = { caseReference, paymentReference };
  return nextUrl;
};

export const redirectToPaymentProvider = (res: Response, nextUrl: string): void => {
  const allowedOrigins = config.get<string[]>('payments.allowedRedirectOrigins');

  let origin: string;
  try {
    origin = new URL(nextUrl).origin;
  } catch {
    throw new Error('Invalid payment redirect URL');
  }

  if (!allowedOrigins.includes(origin)) {
    throw new Error(`Payment redirect origin not allowed: ${origin}`);
  }

  res.redirect(303, nextUrl);
};

export const mapCardPaymentStatus = (status: string | undefined): PaymentOutcome => {
  switch (status?.toLowerCase()) {
    case 'success':
      return 'success';
    case 'failed':
    case 'declined':
      return 'failed';
    default:
      return 'incomplete';
  }
};

export const getPaymentOutcome = async (req: Request, caseReference: string): Promise<PaymentOutcome> => {
  const payment = req.session.payment;
  if (!payment || payment.caseReference !== caseReference) {
    logger.warn('No payment in session for case on return', { caseReference });
    return 'incomplete';
  }

  const ptApi = getPtApi(req.session.user);
  const { status } = await ptApi.getCardPaymentStatus(payment.paymentReference);
  const outcome = mapCardPaymentStatus(status);

  if (outcome !== 'incomplete') {
    delete req.session.payment;
  }
  return outcome;
};
