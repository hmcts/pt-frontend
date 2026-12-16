import type { Request } from 'express';
import type { TFunction } from 'i18next';

import { SummaryListRow, createRowContext } from '../../../section-cya/cyaRow';
import { ApplicationSectionId } from '../../../sections.config';

import { getHelpWithFeesAnswers } from './helpWithFeesAnswers';

const SECTION_ID: ApplicationSectionId = 'tellUsIfYouNeedHelp';

export function buildSectionCyaRows(req: Request, t: TFunction): SummaryListRow[] {
  const ctx = createRowContext(req, SECTION_ID, t);
  if (!ctx) {
    return [];
  }
  const { rows, validatedCase, change, yesNoNotSure } = ctx;

  const { needHelpWithFees, appliedForHelpWithFees, referenceNumber } = getHelpWithFeesAnswers(
    req,
    validatedCase?.helpWithFeesDetails
  );

  const addRow = (field: string, value: string | undefined, changeHref: string, valueText: string = value ?? '') => {
    if (value) {
      rows.push({
        key: { text: t(`rows.${field}.label`) },
        value: { text: valueText },
        actions: { items: [change(changeHref, `rows.${field}.changeHidden`)] },
      });
    }
  };

  const referenceNumberStep =
    appliedForHelpWithFees === 'Yes' ? 'have-you-applied-for-help' : 'you-need-to-apply-for-help-with-fees';

  addRow(
    'needHelpWithFees',
    needHelpWithFees,
    'help-with-fees',
    needHelpWithFees && t(`rows.needHelpWithFees.options.${needHelpWithFees}`)
  );
  addRow(
    'appliedForHelpWithFees',
    appliedForHelpWithFees,
    'have-you-applied-for-help',
    appliedForHelpWithFees && yesNoNotSure(appliedForHelpWithFees)
  );
  addRow('referenceNumber', referenceNumber, referenceNumberStep);

  return rows;
}
