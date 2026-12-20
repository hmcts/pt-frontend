import type { Request } from 'express';
import type { TFunction } from 'i18next';

import { type SummaryListRow, escapeWithLineBreaks, getValidatedCase } from '../../../application/section-cya/cyaRow';

export function buildHardshipRows(req: Request, t: TFunction): SummaryListRow[] {
  const noticeDetails = getValidatedCase(req)?.noticeOfRentIncreaseDetails;
  if (!noticeDetails) {
    return [];
  }

  const rows: SummaryListRow[] = [];

  const push = (labelKey: string, lines: (string | undefined)[]): void => {
    const shown = lines.filter((line): line is string => Boolean(line?.trim()));
    if (shown.length) {
      rows.push({
        key: { text: t(`claimOfHardship.rows.${labelKey}`) },
        value: { html: shown.map(escapeWithLineBreaks).join('<br>') },
      });
    }
  };

  const answer = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim() !== '' ? t(`common:${value.trim().toLowerCase()}`) : undefined;

  push('rentIncreaseToCauseHardship', [answer(noticeDetails.rentIncreaseToCauseHardship)]);
  push('rentIncreaseToCauseHardshipDetails', [noticeDetails.rentIncreaseToCauseHardshipDetails]);
  push(
    'rentIncreaseToCauseHardshipDocuments',
    (noticeDetails.rentIncreaseToCauseHardshipDocuments ?? []).map(document => document.filename)
  );

  return rows;
}
