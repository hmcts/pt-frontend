import type { Request, Response } from 'express';
import { RequestHandler } from 'express';

import { getPtApi } from '@services/ptApi/ptApiClient';

interface RequireCaseStateOptions {
  allowedStates: readonly string[];
  except?: readonly string[];
  redirectTo?: string;
}

export function requireCaseState({
  allowedStates,
  except = [],
  redirectTo = '/',
}: RequireCaseStateOptions): RequestHandler {
  return async (req: Request, res: Response, next) => {
    const stepName = req.path.split('/').filter(Boolean).pop() ?? '';
    if (except.includes(stepName)) {
      return next();
    }

    try {
      const caseReference = String(req.params.caseReference);
      const ptApi = getPtApi(req.session.user);

      req.session.ccdCase = await ptApi.getCaseByCaseReference(caseReference);

      const state = req.session.ccdCase.state;
      return state && allowedStates.includes(state) ? next() : res.redirect(303, redirectTo);
    } catch (error) {
      return next(error);
    }
  };
}
