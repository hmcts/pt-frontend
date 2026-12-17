import type { NextFunction, Request, Response } from 'express';

import { requireSectionAvailable } from '../../../main/middleware/requireSectionAvailable';

import type { JourneyFlowConfig } from '@modules/steps/stepFlow.interface';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';

const CASE_REFERENCE = '1234123412341234';

const getCaseMock = jest.fn();

jest.mock('@services/ptApi/ptApiClient', () => ({
  getPtApi: jest.fn(() => ({
    getCaseByCaseReference: (...args: unknown[]) => getCaseMock(...args),
  })),
}));

describe('requireSectionAvailable', () => {
  const flowConfig: JourneyFlowConfig = {
    basePath: '/:caseReference',
    journeyName: 'test',
    hubStepName: 'task-list',
    sections: [
      { id: 'first', titleKey: 'first', steps: ['question'] },
      { id: 'submit', titleKey: 'submit', dependsOn: ['first'], steps: ['submit'] },
    ],
    steps: {},
  };

  const stepRegistry = {
    question: { isAnswered: (req: Request) => Boolean(req.session.ccdCase?.applicantFirstName) },
    submit: { isAnswered: () => false },
  } as unknown as Record<string, StepDefinition>;

  const run = async (ccdCase?: Record<string, unknown>, config = flowConfig) => {
    const req = {
      params: { caseReference: CASE_REFERENCE },
      session: { user: { accessToken: 'token' }, ccdCase },
    } as unknown as Request;
    const res = { redirect: jest.fn() } as unknown as Response;
    const next = jest.fn() as unknown as NextFunction;
    await requireSectionAvailable('submit', config, stepRegistry)(req, res, next);
    return { req, res, next };
  };

  beforeEach(() => {
    getCaseMock.mockReset();
  });

  it('allows access when every dependency is done, even if the session has no case', async () => {
    getCaseMock.mockResolvedValue({ applicantFirstName: 'Test' });

    const { req, res, next } = await run();

    expect(getCaseMock).toHaveBeenCalledWith(CASE_REFERENCE);
    expect(req.session.ccdCase).toEqual({ applicantFirstName: 'Test' });
    expect(next).toHaveBeenCalledWith();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('redirects to the hub when a dependency is incomplete, ignoring a stale session case', async () => {
    getCaseMock.mockResolvedValue({});

    const { res, next } = await run({ applicantFirstName: 'Stale' });

    expect(res.redirect).toHaveBeenCalledWith(303, `/${CASE_REFERENCE}/task-list`);
    expect(next).not.toHaveBeenCalled();
  });

  it('redirects home when the journey has no hub step', async () => {
    getCaseMock.mockResolvedValue({});

    const { res } = await run(undefined, { ...flowConfig, hubStepName: undefined });

    expect(res.redirect).toHaveBeenCalledWith(303, '/');
  });

  it('passes API errors to next', async () => {
    const error = new Error('pt-api unavailable');
    getCaseMock.mockRejectedValue(error);

    const { res, next } = await run();

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
