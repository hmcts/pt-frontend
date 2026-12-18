import type { NextFunction, Request, Response } from 'express';

import { requireCaseState } from '../../../main/middleware/requireCaseState';

const CASE_REFERENCE = '1234123412341234';
const DRAFT = 'AWAITING_SUBMISSION_TO_HMCTS';
const SUBMITTED = 'PENDING_CASE_ISSUED';
const PENDING_DISPOSAL = 'PendingDisposal';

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

  const stepStates = {
    'submission-confirmation': [SUBMITTED],
    'delete-application-success': [PENDING_DISPOSAL],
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

    const { next } = await run({ allowedStates: [SUBMITTED, 'CASE_ISSUED'] });

    expect(next).toHaveBeenCalledWith();
  });

  it('redirects home when the case is in another state', async () => {
    getCaseMock.mockResolvedValue({ state: SUBMITTED });

    const { res, next } = await run({ allowedStates: [DRAFT] });

    expect(res.redirect).toHaveBeenCalledWith(303, '/');
    expect(next).not.toHaveBeenCalled();
  });

  it('redirects to redirectTo when given', async () => {
    getCaseMock.mockResolvedValue({ state: SUBMITTED });

    const { res } = await run({ allowedStates: [DRAFT], redirectTo: '/case-overview' });

    expect(res.redirect).toHaveBeenCalledWith(303, '/case-overview');
  });

  it('redirects when the case has no state', async () => {
    getCaseMock.mockResolvedValue({});

    const { res, next } = await run({ allowedStates: [DRAFT] });

    expect(res.redirect).toHaveBeenCalledWith(303, '/');
    expect(next).not.toHaveBeenCalled();
  });

  it.each([
    ['submission-confirmation', SUBMITTED],
    ['delete-application-success', PENDING_DISPOSAL],
  ])('allows %s when the case is in its step state %s', async (step, state) => {
    getCaseMock.mockResolvedValue({ state });

    const { req, res, next } = await run({ allowedStates: [DRAFT], stepStates }, `/${CASE_REFERENCE}/${step}`);

    expect(getCaseMock).toHaveBeenCalledWith(CASE_REFERENCE);
    expect(req.session.ccdCase).toEqual({ state });
    expect(next).toHaveBeenCalledWith();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it.each(['submission-confirmation', 'delete-application-success'])(
    'redirects from %s when the case is still a draft',
    async step => {
      getCaseMock.mockResolvedValue({ state: DRAFT });

      const { res, next } = await run({ allowedStates: [DRAFT], stepStates }, `/${CASE_REFERENCE}/${step}`);

      expect(res.redirect).toHaveBeenCalledWith(303, '/');
      expect(next).not.toHaveBeenCalled();
    }
  );

  it('uses allowedStates for steps without their own states', async () => {
    getCaseMock.mockResolvedValue({ state: SUBMITTED });

    const { res, next } = await run(
      { allowedStates: [DRAFT], stepStates },
      `/${CASE_REFERENCE}/check-your-answers-and-submit`
    );

    expect(res.redirect).toHaveBeenCalledWith(303, '/');
    expect(next).not.toHaveBeenCalled();
  });

  it('ignores inherited object keys as step names', async () => {
    getCaseMock.mockResolvedValue({ state: DRAFT });

    const { res, next } = await run({ allowedStates: [DRAFT], stepStates }, `/${CASE_REFERENCE}/constructor`);

    expect(next).toHaveBeenCalledWith();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('passes API errors to next', async () => {
    const error = new Error('pt-api unavailable');
    getCaseMock.mockRejectedValue(error);

    const { res, next } = await run({ allowedStates: [DRAFT] });

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
