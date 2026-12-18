import type { Request, RequestHandler } from 'express';

import { requireCaseRole } from '../middleware/requireCaseRole';
import { requireCaseState } from '../middleware/requireCaseState';

import { flowConfig as applicationFlowConfig } from './application/flow.config';
import { stepRegistry as applicationStepRegistry } from './application/stepRegistry';
import { flowConfig as landlordResponseFlowConfig } from './landlord-response/flow.config';
import { stepRegistry as landlordResponseStepRegistry } from './landlord-response/stepRegistry';
import { flowConfig as linkPartyToCaseFlowConfig } from './link-party-to-case/flow.config';
import { stepRegistry as linkPartyToCaseStepRegistry } from './link-party-to-case/stepRegistry';
import { flowConfig as newApplicationFlowConfig } from './new-application/flow.config';
import { stepRegistry as newApplicationStepRegistry } from './new-application/stepRegistry';
import { flowConfig as preApplicationFlowConfig } from './pre-application/flow.config';
import { stepRegistry as preApplicationStepRegistry } from './pre-application/stepRegistry';

import { Logger } from '@modules/logger';
import { getStepOrder } from '@modules/steps/flow';
import type { JourneyFlowConfig } from '@modules/steps/stepFlow.interface';
import type { StepDefinition } from '@modules/steps/stepFormData.interface';
import { CaseRole } from '@services/ccd/ccdCase.interface';
import { validateSectionConfig } from '@services/sectionStatus';

const logger = Logger.getLogger('steps');

export interface ResolvedJourneyConfig {
  flowConfig: JourneyFlowConfig;
  stepRegistry: Record<string, StepDefinition>;
}

export interface JourneyConfig {
  name: string;
  slug: string;
  default: ResolvedJourneyConfig;
  // Stacked onto the journey's :caseReference param callback (see registerAllJourneys).
  routeMiddleware?: RequestHandler[];
}

// Journey registry - add new journeys here
export const journeyRegistry: Record<string, JourneyConfig> = {
  preApplication: {
    name: 'preApplication',
    slug: 'pre-application',
    default: {
      flowConfig: preApplicationFlowConfig,
      stepRegistry: preApplicationStepRegistry,
    },
  },
  newApplication: {
    name: 'newApplication',
    slug: 'new-application',
    default: {
      flowConfig: newApplicationFlowConfig,
      stepRegistry: newApplicationStepRegistry,
    },
  },
  linkPartyToCase: {
    name: 'linkPartyToCase',
    slug: 'linkPartyToCase',
    default: {
      flowConfig: linkPartyToCaseFlowConfig,
      stepRegistry: linkPartyToCaseStepRegistry,
    },
  },
  application: {
    name: 'application',
    slug: 'application',
    routeMiddleware: [
      requireCaseRole(CaseRole.CREATOR),
      requireCaseState({
        allowedStates: ['AWAITING_SUBMISSION_TO_HMCTS'],
        stepStates: {
          'submission-confirmation': ['PENDING_CASE_ISSUED'],
          'delete-application-success': ['PendingDisposal'],
        },
      }),
    ],
    default: {
      flowConfig: applicationFlowConfig,
      stepRegistry: applicationStepRegistry,
    },
  },
  landlordResponse: {
    name: 'landlordResponse',
    slug: 'landlordResponse',
    default: {
      flowConfig: landlordResponseFlowConfig,
      stepRegistry: landlordResponseStepRegistry,
    },
  },
};

// Startup invariants — fail loud at module load, not at request time.
// Exported for unit testing without re-importing the whole registry.
export function validateJourneyRegistry(registry: Record<string, JourneyConfig>): void {
  const seenSlugs = new Set<string>();
  for (const journey of Object.values(registry)) {
    if (seenSlugs.has(journey.slug)) {
      throw new Error(`Duplicate journey slug "${journey.slug}" in journeyRegistry`);
    }
    seenSlugs.add(journey.slug);

    // Sectionalised flows must have an acyclic dependsOn graph with valid refs.
    // No-op for flows without sections
    validateSectionConfig(journey.default.flowConfig);
  }
}

validateJourneyRegistry(journeyRegistry);

export function journeyForSlug(slug: string): JourneyConfig | undefined {
  return Object.values(journeyRegistry).find(journey => journey.slug === slug);
}

function getJourneyConfigForRequest(journeyName: string): ResolvedJourneyConfig | undefined {
  const journey = journeyRegistry[journeyName];
  if (!journey) {
    logger.warn(`Failed to load JourneyConfig for journey name [${journeyName}]`);
    return undefined;
  }

  return journey.default;
}

function getRegistrationStepNames(journey: JourneyConfig): string[] {
  const stepNames = new Set<string>([
    ...getStepOrder(journey.default.flowConfig),
    ...Object.keys(journey.default.stepRegistry),
  ]);

  return Array.from(stepNames);
}

export function getFlowConfigForJourney(journeyName: string): JourneyFlowConfig | undefined {
  return getJourneyConfigForRequest(journeyName)?.flowConfig;
}

export function getStepForJourney(journeyName: string, stepName: string): StepDefinition | undefined {
  return getJourneyConfigForRequest(journeyName)?.stepRegistry[stepName];
}

// Helper function to get steps for a specific journey
export function getStepsForJourney(journeyName: string, req?: Request): StepDefinition[] {
  const journey = journeyRegistry[journeyName];
  if (!journey) {
    return [];
  }

  const activeJourney = getJourneyConfigForRequest(journeyName);
  const stepNames = req && activeJourney ? getStepOrder(activeJourney.flowConfig) : getRegistrationStepNames(journey);

  return stepNames
    .map(stepName => {
      if (req && activeJourney) {
        return activeJourney.stepRegistry[stepName];
      }

      return journey.default.stepRegistry[stepName];
    })
    .filter((step: StepDefinition | undefined): step is StepDefinition => step !== undefined);
}

export function shouldShowStep(req: Request, stepName: string, flowConfig: JourneyFlowConfig): boolean {
  const stepConfig = flowConfig.steps[stepName];
  if (!stepConfig || !stepConfig.showCondition) {
    return true;
  }

  return stepConfig.showCondition(req);
}
