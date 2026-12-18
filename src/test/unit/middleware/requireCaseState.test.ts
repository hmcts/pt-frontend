import type { NextFunction, Request, Response } from 'express';

import { requireCaseState } from '../../../main/middleware/requireCaseState';

const CASE_REFERENCE = '1234123412341234';
const DRAFT = 'AWAITING_SUBMISSION_TO_HMCTS';

const getCaseMock = jest.fn();

jest.mock('@services/ptApi/ptApiClient', () => ({
  getPtApi: jest.fn(() => ({
    getCaseByCaseReference: (...args: unknown[]) => getCaseMock(...args),
  })),
}));

describe('requireCaseState', () => {
  const run = async (options: Parameters<typeof requireCaseState>[0], path = `/${CASE_REFERENCE}/task-list`) => {
    const req = {
      path,
      params: { caseReference: CASE_REFERENCE },
      session: { user: { accessToken: 'token' } },
    } as unknown as Request;
    const res = { redirect: jest.fn() } as unknown as Response;
    const next = jest.fn() as unknown as NextFunction;

    await requireCaseState(options)(req, res, next);

    return { req, res, next };
  };

  beforeEach(() => {
    getCaseMock.mockReset();
  });

  it('calls next when the case is in an allowed state', async () => {
    getCaseMock.mockResolvedValue({ state: DRAFT });

    const { req, res, next } = await run({ allowedStates: [DRAFT] });

    expect(getCaseMock).toHaveBeenCalledWith(CASE_REFERENCE);
    expect(req.session.ccdCase).toEqual({ state: DRAFT });
    expect(next).toHaveBeenCalledWith();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('allows any of several allowed states', async () => {
    getCaseMock.mockResolvedValue({ state: 'CASE_ISSUED' });

    const { next } = await run({ allowedStates: ['PENDING_CASE_ISSUED', 'CASE_ISSUED'] });

    expect(next).toHaveBeenCalledWith();
  });

  it('redirects home when the case is in another state', async () => {
    getCaseMock.mockResolvedValue({ state: 'PENDING_CASE_ISSUED' });

    const { res, next } = await run({ allowedStates: [DRAFT] });

    expect(res.redirect).toHaveBeenCalledWith(303, '/');
    expect(next).not.toHaveBeenCalled();
  });

  it('redirects to redirectTo when given', async () => {
    getCaseMock.mockResolvedValue({ state: 'PENDING_CASE_ISSUED' });

    const { res } = await run({ allowedStates: [DRAFT], redirectTo: '/case-overview' });

    expect(res.redirect).toHaveBeenCalledWith(303, '/case-overview');
  });

  it('redirects when the case has no state', async () => {
    getCaseMock.mockResolvedValue({});

    const { res, next } = await run({ allowedStates: [DRAFT] });

    expect(res.redirect).toHaveBeenCalledWith(303, '/');
    expect(next).not.toHaveBeenCalled();
  });

  it('skips the check for exempt steps without calling the API', async () => {
    const { res, next } = await run(
      { allowedStates: [DRAFT], except: ['submission-confirmation'] },
      `/${CASE_REFERENCE}/submission-confirmation`
    );

    expect(getCaseMock).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('still checks steps that are not exempt', async () => {
    getCaseMock.mockResolvedValue({ state: 'PENDING_CASE_ISSUED' });

    const { res } = await run(
      { allowedStates: [DRAFT], except: ['submission-confirmation'] },
      `/${CASE_REFERENCE}/check-your-answers-and-submit`
    );

    expect(getCaseMock).toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(303, '/');
  });

  it('passes API errors to next', async () => {
    const error = new Error('pt-api unavailable');
    getCaseMock.mockRejectedValue(error);

    const { res, next } = await run({ allowedStates: [DRAFT] });

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
