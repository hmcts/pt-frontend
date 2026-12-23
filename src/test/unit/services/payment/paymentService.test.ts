import type { Request, Response } from 'express';

import {
  getPaymentOutcome,
  mapCardPaymentStatus,
  redirectToPaymentProvider,
  startCardPayment,
} from '@services/payment/paymentService';
import { isSecureTransport } from '@utils/environment';

const mockRequestApplicationFee = jest.fn();
const mockCreateCardPayment = jest.fn();
const mockGetCardPaymentStatus = jest.fn();

jest.mock('@services/ptApi/ptApiClient', () => ({
  getPtApi: jest.fn(() => ({
    requestApplicationFee: mockRequestApplicationFee,
    createCardPayment: mockCreateCardPayment,
    getCardPaymentStatus: mockGetCardPaymentStatus,
  })),
}));

jest.mock('@utils/environment', () => ({
  isSecureTransport: jest.fn(() => true),
}));

jest.mock('config', () => ({
  get: jest.fn((key: string) => {
    switch (key) {
      case 'port':
        return 4000;
      case 'payments.allowedRedirectOrigins':
        return ['https://card.payments.service.gov.uk'];
      default:
        throw new Error(`Unexpected config key ${key}`);
    }
  }),
}));

const CASE_REF = '1234123412341234';
const OTHER_CASE_REF = '4321432143214321';
const NEXT_URL = 'https://card.payments.service.gov.uk/secure/abc-123';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const makeReq = (overrides: Record<string, any> = {}): Request =>
  ({
    language: 'en',
    query: {},
    session: { user: {} },
    res: { locals: { host: 'pt.aat.platform.hmcts.net' } },
    ...overrides,
  }) as unknown as Request;

describe('paymentService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (isSecureTransport as jest.Mock).mockReturnValue(true);
  });

  describe('mapCardPaymentStatus', () => {
    it.each([
      ['Success', 'success'],
      ['success', 'success'],
      ['Failed', 'failed'],
      ['Declined', 'failed'],
      ['Initiated', 'incomplete'],
      ['Pending', 'incomplete'],
      ['Unexpected', 'incomplete'],
      [undefined, 'incomplete'],
    ])('maps %s to %s', (status, outcome) => {
      expect(mapCardPaymentStatus(status)).toBe(outcome);
    });
  });

  describe('redirectToPaymentProvider', () => {
    const makeRes = () => ({ redirect: jest.fn() }) as unknown as Response;

    it('redirects to an allowed GOV.UK Pay URL', () => {
      const res = makeRes();
      redirectToPaymentProvider(res, NEXT_URL);
      expect(res.redirect).toHaveBeenCalledWith(303, NEXT_URL);
    });

    it.each([
      ['a lookalike domain', 'https://card.payments.service.gov.uk.evil.com/secure/abc'],
      ['plain http', 'http://card.payments.service.gov.uk/secure/abc'],
      ['another site', 'https://example.com/pay'],
    ])('refuses %s', (_label, url) => {
      const res = makeRes();
      expect(() => redirectToPaymentProvider(res, url)).toThrow('Payment redirect origin not allowed');
      expect(res.redirect).not.toHaveBeenCalled();
    });

    it('refuses a malformed URL', () => {
      const res = makeRes();
      expect(() => redirectToPaymentProvider(res, 'not a url')).toThrow('Invalid payment redirect URL');
      expect(res.redirect).not.toHaveBeenCalled();
    });
  });

  describe('startCardPayment', () => {
    beforeEach(() => {
      mockRequestApplicationFee.mockResolvedValue({ serviceRequestReference: 'SR-1', amount: 47, status: 'Not paid' });
      mockCreateCardPayment.mockResolvedValue({ paymentReference: 'RC-1', status: 'Initiated', nextUrl: NEXT_URL });
    });

    it('creates a card payment against the service request and returns the GOV.UK Pay URL', async () => {
      const req = makeReq();

      await expect(startCardPayment(req, CASE_REF)).resolves.toBe(NEXT_URL);

      expect(mockRequestApplicationFee).toHaveBeenCalledWith(CASE_REF);
      expect(mockCreateCardPayment).toHaveBeenCalledWith('SR-1', {
        language: 'en',
        returnUrl: `https://pt.aat.platform.hmcts.net/${CASE_REF}/payment-return`,
      });
    });

    it('stores the payment reference against the case in the session', async () => {
      const req = makeReq();
      await startCardPayment(req, CASE_REF);
      expect(req.session.payment).toEqual({ caseReference: CASE_REF, paymentReference: 'RC-1' });
    });

    it('asks GOV.UK Pay for Welsh when the user is browsing in Welsh', async () => {
      await startCardPayment(makeReq({ language: 'cy' }), CASE_REF);
      expect(mockCreateCardPayment).toHaveBeenCalledWith('SR-1', expect.objectContaining({ language: 'cy' }));
    });

    it('builds an http return URL with the port when running locally', async () => {
      (isSecureTransport as jest.Mock).mockReturnValue(false);
      await startCardPayment(makeReq({ res: { locals: { host: 'localhost' } } }), CASE_REF);
      expect(mockCreateCardPayment).toHaveBeenCalledWith(
        'SR-1',
        expect.objectContaining({ returnUrl: `http://localhost:4000/${CASE_REF}/payment-return` })
      );
    });

    it('does not create a card payment or touch the session when the service request fails', async () => {
      mockRequestApplicationFee.mockRejectedValue(new Error('pt-api unavailable'));
      const req = makeReq();

      await expect(startCardPayment(req, CASE_REF)).rejects.toThrow('pt-api unavailable');

      expect(mockCreateCardPayment).not.toHaveBeenCalled();
      expect(req.session.payment).toBeUndefined();
    });

    it('asks GOV.UK Pay for Welsh when the language is in the query string', async () => {
      await startCardPayment(makeReq({ language: undefined, query: { lang: 'cy' } }), CASE_REF);
      expect(mockCreateCardPayment).toHaveBeenCalledWith('SR-1', expect.objectContaining({ language: 'cy' }));
    });
  });

  describe('getPaymentOutcome', () => {
    const reqWithPayment = (caseReference = CASE_REF) =>
      makeReq({ session: { user: {}, payment: { caseReference, paymentReference: 'RC-1' } } });

    it('is incomplete without checking pt-api when there is no payment in the session', async () => {
      await expect(getPaymentOutcome(makeReq(), CASE_REF)).resolves.toBe('incomplete');
      expect(mockGetCardPaymentStatus).not.toHaveBeenCalled();
    });

    it('is incomplete without checking pt-api when the session payment is for another case', async () => {
      await expect(getPaymentOutcome(reqWithPayment(OTHER_CASE_REF), CASE_REF)).resolves.toBe('incomplete');
      expect(mockGetCardPaymentStatus).not.toHaveBeenCalled();
    });

    it.each([
      ['Success', 'success'],
      ['Failed', 'failed'],
    ])('returns %s and clears the session payment', async (status, outcome) => {
      mockGetCardPaymentStatus.mockResolvedValue({ status });
      const req = reqWithPayment();

      await expect(getPaymentOutcome(req, CASE_REF)).resolves.toBe(outcome);

      expect(mockGetCardPaymentStatus).toHaveBeenCalledWith('RC-1');
      expect(req.session.payment).toBeUndefined();
    });

    it('keeps the session payment while the payment is still in progress', async () => {
      mockGetCardPaymentStatus.mockResolvedValue({ status: 'Initiated' });
      const req = reqWithPayment();

      await expect(getPaymentOutcome(req, CASE_REF)).resolves.toBe('incomplete');

      expect(req.session.payment).toEqual({ caseReference: CASE_REF, paymentReference: 'RC-1' });
    });

    it('rethrows and keeps the session payment when the status check fails', async () => {
      mockGetCardPaymentStatus.mockRejectedValue(new Error('pt-api unavailable'));
      const req = reqWithPayment();

      await expect(getPaymentOutcome(req, CASE_REF)).rejects.toThrow('pt-api unavailable');

      expect(req.session.payment).toBeDefined();
    });
  });
});
