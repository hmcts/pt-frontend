import type { Request, Response } from 'express';
import { RequestHandler } from 'express';

import { getPtApi } from '@services/ptApi/ptApiClient';

interface RequireCaseStateOptions {
  allowedStates: readonly string[];
  stepStates?: Readonly<Record<string, readonly string[]>>;
  redirectTo?: string;
}

export function requireCaseState({
  allowedStates,
  stepStates = {},
  redirectTo = '/',
}: RequireCaseStateOptions): RequestHandler {
  return async (req: Request, res: Response, next) => {
    const stepName = req.path.split('/').filter(Boolean).pop() ?? '';
    const permitted = Object.prototype.hasOwnProperty.call(stepStates, stepName) ? stepStates[stepName] : allowedStates;

    try {
      const caseReference = String(req.params.caseReference);
      const ptApi = getPtApi(req.session.user);

      req.session.ccdCase = await ptApi.getCaseByCaseReference(caseReference);

      const state = req.session.ccdCase.state;
      return state && permitted.includes(state) ? next() : res.redirect(303, redirectTo);
    } catch (error) {
      return next(error);
    }
  };
}
