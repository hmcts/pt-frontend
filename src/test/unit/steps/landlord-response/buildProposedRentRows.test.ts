import type { Request } from 'express';

import { buildProposedRentRows } from '../../../../main/steps/landlord-response/your-response/review-proposed-rent/buildProposedRentRows';

import type { RentDetails } from '@services/ccd/ccdCase.interface';

const CASE_REF = '1234123412341234';
const t = ((key: string) => key) as never;

const makeReq = (rentDetails?: Partial<RentDetails>, caseReference = CASE_REF): Request =>
  ({
    params: { caseReference: CASE_REF },
    session: { ccdCase: { caseReference, rentDetails } },
  }) as unknown as Request;

const rowsFor = (rentDetails?: Partial<RentDetails>, caseReference?: string) =>
  buildProposedRentRows(makeReq(rentDetails, caseReference), t).map(row => [
    row.key.text,
    row.value.text ?? row.value.html,
  ]);

const file = (filename: string) => ({ url: `http://dm-store/${filename}`, filename });

describe('buildProposedRentRows', () => {
  it('shows every answer the tenant gave, in the design order', () => {
    expect(
      rowsFor({
        applicantSuggestedMarketRent: 777,
        applicantSuggestedMarketRentFrequency: 'monthly',
        applicantSuggestedMarketRentReasons: 'Similar flats\nnearby <b>cost less</b>',
        suggestedMarketRentEvidence: [file('rent.pdf'), file('listing.png')],
        additionalPropertyInfoToConsiderWhenDetermining: 'Yes',
        additionalPropertyInfoToConsiderWhenDeterminingDetails: 'The boiler is old',
      })
    ).toEqual([
      ['proposedRent.rows.proposedRent.monthly', '£777.00'],
      ['proposedRent.rows.reasons', 'Similar flats<br>nearby &lt;b&gt;cost less&lt;/b&gt;'],
      ['proposedRent.rows.evidence', 'rent.pdf<br>listing.png'],
      ['proposedRent.rows.anythingElse', 'The boiler is old'],
    ]);
  });

  it.each(['weekly', 'fortnightly', 'yearly'])('labels a %s rent by its frequency', frequency => {
    expect(rowsFor({ applicantSuggestedMarketRent: 50, applicantSuggestedMarketRentFrequency: frequency })).toEqual([
      [`proposedRent.rows.proposedRent.${frequency}`, '£50.00'],
    ]);
  });

  it('shows how often an Other rent is paid under the amount', () => {
    expect(
      rowsFor({
        applicantSuggestedMarketRent: 900,
        applicantSuggestedMarketRentFrequency: 'other',
        applicantSuggestedMarketRentFrequencyOther: 'Every 4 weeks',
      })
    ).toEqual([['proposedRent.rows.proposedRent.other', '£900.00<br>Every 4 weeks']]);
  });

  it('uses the plain label when no frequency was given', () => {
    expect(rowsFor({ applicantSuggestedMarketRent: 900 })).toEqual([
      ['proposedRent.rows.proposedRent.other', '£900.00'],
    ]);
  });

  it('shows No when the tenant has nothing else for the tribunal to consider', () => {
    expect(rowsFor({ additionalPropertyInfoToConsiderWhenDetermining: 'No' })).toEqual([
      ['proposedRent.rows.anythingElse', 'common:no'],
    ]);
  });

  it('leaves out anything the tenant did not answer', () => {
    expect(rowsFor({ applicantSuggestedMarketRentReasons: '  ', suggestedMarketRentEvidence: [] })).toEqual([]);
  });

  it('shows nothing for a different case or no rent details', () => {
    expect(rowsFor({ applicantSuggestedMarketRent: 777 }, '9999888877776666')).toEqual([]);
    expect(rowsFor(undefined)).toEqual([]);
  });
});
