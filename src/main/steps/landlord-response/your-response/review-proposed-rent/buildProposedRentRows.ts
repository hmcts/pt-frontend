import type { Request } from 'express';
import type { TFunction } from 'i18next';

import {
  type SummaryListRow,
  escapeWithLineBreaks,
  getValidatedCase,
  isYes,
} from '../../../application/section-cya/cyaRow';

import { displayRentAmount } from '@utils/rentAmount';

const rentFrequencies = ['weekly', 'fortnightly', 'monthly', 'yearly'];

export function buildProposedRentRows(req: Request, t: TFunction): SummaryListRow[] {
  const rentDetails = getValidatedCase(req)?.rentDetails;
  if (!rentDetails) {
    return [];
  }

  const rows: SummaryListRow[] = [];

  const push = (labelKey: string, lines: (string | undefined)[]): void => {
    const shown = lines.filter((line): line is string => Boolean(line?.trim()));
    if (shown.length) {
      rows.push({
        key: { text: t(`proposedRent.rows.${labelKey}`) },
        value: { html: shown.map(escapeWithLineBreaks).join('<br>') },
      });
    }
  };

  const amount = displayRentAmount(rentDetails.applicantSuggestedMarketRent);
  if (amount !== undefined) {
    const frequency = rentDetails.applicantSuggestedMarketRentFrequency;
    if (frequency && rentFrequencies.includes(frequency)) {
      push(`proposedRent.${frequency}`, [`£${amount}`]);
    } else {
      const other = frequency === 'other' ? rentDetails.applicantSuggestedMarketRentFrequencyOther : undefined;
      push('proposedRent.other', [`£${amount}`, other]);
    }
  }

  push('reasons', [rentDetails.applicantSuggestedMarketRentReasons]);
  push(
    'evidence',
    (rentDetails.suggestedMarketRentEvidence ?? []).map(document => document.filename)
  );

  const anythingElse = rentDetails.additionalPropertyInfoToConsiderWhenDetermining;
  const anythingElseDetails = rentDetails.additionalPropertyInfoToConsiderWhenDeterminingDetails;
  if (typeof anythingElse === 'string' && isYes(anythingElse) && anythingElseDetails?.trim()) {
    push('anythingElse', [anythingElseDetails]);
  } else if (typeof anythingElse === 'string' && anythingElse.trim() !== '') {
    push('anythingElse', [t(`common:${anythingElse.trim().toLowerCase()}`)]);
  }

  return rows;
}
