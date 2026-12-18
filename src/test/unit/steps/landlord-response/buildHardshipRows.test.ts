import type { Request } from 'express';

import { buildHardshipRows } from '../../../../main/steps/landlord-response/your-response/hardship/buildHardshipRows';

import type { NoticeOfRentIncreaseDetails } from '@services/ccd/ccdCase.interface';

const CASE_REF = '1234123412341234';
const t = ((key: string) => key) as never;

const rowsFor = (noticeOfRentIncreaseDetails?: Partial<NoticeOfRentIncreaseDetails>) =>
  buildHardshipRows(
    {
      params: { caseReference: CASE_REF },
      session: { ccdCase: { caseReference: CASE_REF, noticeOfRentIncreaseDetails } },
    } as unknown as Request,
    t
  ).map(row => [row.key.text, row.value.html]);

const file = (filename: string) => ({ url: `http://dm-store/${filename}`, filename });

describe('buildHardshipRows', () => {
  it('shows the hardship answer, details and evidence file names', () => {
    expect(
      rowsFor({
        rentIncreaseToCauseHardship: 'Yes',
        rentIncreaseToCauseHardshipDetails: 'I would fall\nbehind on bills',
        rentIncreaseToCauseHardshipDocuments: [file('payslip.pdf'), file('bills.png')],
      })
    ).toEqual([
      ['claimOfHardship.rows.rentIncreaseToCauseHardship', 'common:yes'],
      ['claimOfHardship.rows.rentIncreaseToCauseHardshipDetails', 'I would fall<br>behind on bills'],
      ['claimOfHardship.rows.rentIncreaseToCauseHardshipDocuments', 'payslip.pdf<br>bills.png'],
    ]);
  });

  it.each([
    ['there are no notice details', undefined],
    ['the tenant gave no hardship answers', {}],
  ])('shows no rows when %s', (_label, noticeOfRentIncreaseDetails) => {
    expect(rowsFor(noticeOfRentIncreaseDetails)).toEqual([]);
  });
});
