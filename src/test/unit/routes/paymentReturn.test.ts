import { Application, NextFunction, Request, Response } from 'express';

import paymentReturn from '@routes/paymentReturn';
import { getPaymentOutcome } from '@services/payment/paymentService';

jest.mock('../../../main/middleware', () => ({
  oidcMiddleware: jest.fn(),
}));

jest.mock('@services/payment/paymentService', () => ({
  ...jest.requireActual('@services/payment/paymentService'),
  getPaymentOutcome: jest.fn(),
}));

const CASE_REF = '1234123412341234';

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

describe('payment return route', () => {
  let app: Application;
  let handler: Handler;

  beforeEach(() => {
    jest.clearAllMocks();
    app = { get: jest.fn() } as unknown as Application;
    paymentReturn(app);
    const args = (app.get as jest.Mock).mock.calls[0];
    handler = args[args.length - 1];
  });

  const call = async (caseReference: string) => {
    const req = { params: { caseReference }, session: {} } as unknown as Request;
    const res = { redirect: jest.fn() } as unknown as Response;
    const next = jest.fn();
    await handler(req, res, next);
    return { req, res, next };
  };

  it('registers the return URL behind the login middleware', () => {
    const { oidcMiddleware } = jest.requireMock('../../../main/middleware');
    expect(app.get).toHaveBeenCalledWith('/:caseReference/payment-return', oidcMiddleware, expect.any(Function));
  });

  it.each([
    ['success', 'submission-confirmation'],
    ['failed', 'payment-failed'],
    ['incomplete', 'pay-fee'],
  ])('redirects a %s payment to %s', async (outcome, step) => {
    (getPaymentOutcome as jest.Mock).mockResolvedValue(outcome);

    const { req, res } = await call(CASE_REF);

    expect(getPaymentOutcome).toHaveBeenCalledWith(req, CASE_REF);
    expect(res.redirect).toHaveBeenCalledWith(303, `/${CASE_REF}/${step}`);
  });

  it('redirects home without checking payment when the case reference is invalid', async () => {
    const { res } = await call('not-a-case-ref');

    expect(getPaymentOutcome).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(303, '/');
  });

  it('passes the error on when the payment status cannot be checked', async () => {
    const error = new Error('pt-api unavailable');
    (getPaymentOutcome as jest.Mock).mockRejectedValue(error);

    const { res, next } = await call(CASE_REF);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
