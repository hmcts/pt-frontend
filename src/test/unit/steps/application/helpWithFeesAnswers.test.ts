import type { Request } from 'express';

import { getHelpWithFeesAnswers } from '../../../../main/steps/application/review-submit-and-pay/tell-us-if-you-need-help/check-your-answers-help-with-fees/helpWithFeesAnswers';

import type { HelpWithFeesDetails } from '@services/ccd/ccdCase.interface';

const CASE_REF = '1234123412341234';
const REFERENCE = 'HWF-A1B-23C';
const OTHER_REFERENCE = 'HWF-Z9Y-87X';

const makeReq = (formData: Record<string, Record<string, unknown>> = {}): Request =>
  ({
    params: { caseReference: CASE_REF },
    session: { formData: { [CASE_REF]: formData } },
  }) as unknown as Request;

const needsHelp = { 'help-with-fees': { needHelpWithFees: 'Yes' } };

describe('getHelpWithFeesAnswers', () => {
  describe('when help is not needed or not answered', () => {
    it('returns undefined when nothing has been answered', () => {
      expect(getHelpWithFeesAnswers(makeReq(), undefined)).toStrictEqual({ needHelpWithFees: undefined });
    });

    it('converts a saved null answer to undefined', () => {
      expect(getHelpWithFeesAnswers(makeReq(), { needHelpWithFees: null })).toStrictEqual({
        needHelpWithFees: undefined,
      });
    });

    it('drops the later answers when the applicant changes their answer to No', () => {
      const req = makeReq({
        'help-with-fees': { needHelpWithFees: 'No' },
        'have-you-applied-for-help': {
          appliedForHelpWithFees: 'Yes',
          'appliedForHelpWithFees.referenceNumber': REFERENCE,
        },
      });
      const saved: HelpWithFeesDetails = {
        needHelpWithFees: 'Yes',
        appliedForHelpWithFees: 'Yes',
        referenceNumber: REFERENCE,
      };

      expect(getHelpWithFeesAnswers(req, saved)).toStrictEqual({ needHelpWithFees: 'No' });
    });
  });

  describe('when both pages have a reference number in the session', () => {
    it.each([
      ['Yes', REFERENCE],
      ['No', OTHER_REFERENCE],
    ])('uses the matching page when appliedForHelpWithFees is %s', (appliedForHelpWithFees, referenceNumber) => {
      const req = makeReq({
        ...needsHelp,
        'have-you-applied-for-help': {
          appliedForHelpWithFees,
          'appliedForHelpWithFees.referenceNumber': REFERENCE,
        },
        'you-need-to-apply-for-help-with-fees': { referenceNumber: OTHER_REFERENCE },
      });

      expect(getHelpWithFeesAnswers(req, undefined)).toStrictEqual({
        needHelpWithFees: 'Yes',
        appliedForHelpWithFees,
        referenceNumber,
      });
    });
  });

  describe('when falling back to the saved case', () => {
    it.each(['Yes', 'No'] as const)(
      'returns the saved answers when appliedForHelpWithFees is %s and the session is empty',
      appliedForHelpWithFees => {
        const saved: HelpWithFeesDetails = {
          needHelpWithFees: 'Yes',
          appliedForHelpWithFees,
          referenceNumber: REFERENCE,
        };

        expect(getHelpWithFeesAnswers(makeReq(), saved)).toStrictEqual(saved);
      }
    );

    it('converts a saved null appliedForHelpWithFees to undefined', () => {
      const saved: HelpWithFeesDetails = { needHelpWithFees: 'Yes', appliedForHelpWithFees: null };

      expect(getHelpWithFeesAnswers(makeReq(), saved)).toStrictEqual({
        needHelpWithFees: 'Yes',
        appliedForHelpWithFees: undefined,
        referenceNumber: undefined,
      });
    });

    it('prefers the reference number in the session over the saved one', () => {
      const req = makeReq({ 'you-need-to-apply-for-help-with-fees': { referenceNumber: OTHER_REFERENCE } });
      const saved: HelpWithFeesDetails = {
        needHelpWithFees: 'Yes',
        appliedForHelpWithFees: 'No',
        referenceNumber: REFERENCE,
      };

      expect(getHelpWithFeesAnswers(req, saved).referenceNumber).toBe(OTHER_REFERENCE);
    });

    it.each([
      ['Yes', 'No'],
      ['No', 'Yes'],
    ] as const)(
      'clears the saved reference number when appliedForHelpWithFees changes from %s to %s',
      (savedAnswer, newAnswer) => {
        const req = makeReq({ 'have-you-applied-for-help': { appliedForHelpWithFees: newAnswer } });
        const saved: HelpWithFeesDetails = {
          needHelpWithFees: 'Yes',
          appliedForHelpWithFees: savedAnswer,
          referenceNumber: REFERENCE,
        };

        expect(getHelpWithFeesAnswers(req, saved)).toStrictEqual({
          needHelpWithFees: 'Yes',
          appliedForHelpWithFees: newAnswer,
          referenceNumber: '',
        });
      }
    );
  });
});
