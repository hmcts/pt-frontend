import { NextFunction, Request, RequestHandler, Response } from 'express';

import { Logger } from '@modules/logger';
import { getStepUrl } from '@modules/steps/flow';
import type { JourneyFlowConfig } from '@modules/steps/stepFlow.interface';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { getPtApi } from '@services/ptApi/ptApiClient';
import { getAllSectionStatuses } from '@services/sectionStatus';

const logger = Logger.getLogger('requireSectionAvailable');

export function requireSectionAvailable(
  sectionId: string,
  flowConfig: JourneyFlowConfig,
  stepRegistry: Record<string, StepDefinition>
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const caseReference = String(req.params.caseReference);

    try {
      const ptApi = getPtApi(req.session.user);
      req.session.ccdCase = await ptApi.getCaseByCaseReference(caseReference);

      const statuses = await getAllSectionStatuses(flowConfig, stepRegistry, req);
      if (statuses.get(sectionId) !== 'NOT_AVAILABLE_YET') {
        return next();
      }

      logger.info('Section has unmet dependencies, redirecting', { caseReference, sectionId });
      const redirectUrl = flowConfig.hubStepName ? getStepUrl(flowConfig.hubStepName, flowConfig, caseReference) : '/';
      return res.redirect(303, redirectUrl);
    } catch (error) {
      return next(error);
    }
  };
}
