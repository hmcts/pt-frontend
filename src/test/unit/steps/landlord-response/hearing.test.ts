import type { Request } from 'express';

import '../../../../main/steps/landlord-response/your-response/hearing/index';
import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

const CASE_REF = '1234123412341234';
const MAX_LENGTH = 500;
const MIN_LENGTH = 2;

describe('landlord-response hearing step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  const makeReq = (formData: Record<string, unknown> = {}, landlordResponse?: Record<string, unknown>): Request =>
    ({
      params: { caseReference: CASE_REF },
      session: {
        formData: { [CASE_REF]: formData },
        ccdCase: { landlordResponse },
      },
    }) as unknown as Request;

  describe('reason validator', () => {
    const validate = (value: unknown): boolean | string =>
      capturedConfig.fields[0].options[1].subFields.decisionWithoutHearingReason.validator(value);

    it('accepts a reason up to the max limit', () => {
      expect(validate('a'.repeat(MAX_LENGTH))).toBe(true);
    });

    it('returns the error key when the reason is too long', () => {
      expect(validate('a'.repeat(MAX_LENGTH + 1))).toBe('errors.decisionWithoutHearingReason.invalidMaxLength');
    });

    it('accepts a reason down to the min limit', () => {
      expect(validate('a'.repeat(MIN_LENGTH))).toBe(true);
    });

    it('returns the error key when the reason is too short', () => {
      expect(validate('a'.repeat(MIN_LENGTH - 1))).toBe('errors.decisionWithoutHearingReason.invalidMinLength');
    });
  });

  describe('isAnswered', () => {
    it('is not answered when nothing has been saved', () => {
      expect(capturedConfig.isAnswered(makeReq())).toBe(false);
      expect(capturedConfig.isAnswered(makeReq({}))).toBe(false);
    });

    it('is answered when the landlord selects Yes to a decision without a hearing', () => {
      expect(capturedConfig.isAnswered(makeReq({}, { decisionWithoutHearing: 'Yes' }))).toBe(true);
    });

    it('is answered when the landlord selects No to a decision without a hearing, and provides a reason', () => {
      const req = makeReq(
        {},
        {
          decisionWithoutHearing: 'No',
          decisionWithoutHearingReason: 'I have my reasons',
        }
      );

      expect(capturedConfig.isAnswered(req)).toBe(true);
    });

    it('is not answered when the landlord selects No to a decision without a hearing, but provides no reason', () => {
      expect(capturedConfig.isAnswered(makeReq({}, { decisionWithoutHearing: 'No' }))).toBe(false);
    });

    it('is not answered when the saved reason is longer than the limit', () => {
      const req = makeReq(
        {},
        {
          decisionWithoutHearing: 'No',
          decisionWithoutHearingReason: 'a'.repeat(MAX_LENGTH + 1),
        }
      );

      expect(capturedConfig.isAnswered(req)).toBe(false);
    });
  });

  describe('getInitialFormData', () => {
    it('returns the answers from the form data', () => {
      const req = makeReq({
        hearing: { decisionWithoutHearing: 'No', 'decisionWithoutHearing.decisionWithoutHearingReason': 'My reasons' },
      });

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        decisionWithoutHearing: 'No',
        'decisionWithoutHearing.decisionWithoutHearingReason': 'My reasons',
      });
    });

    it('falls back to the saved case', () => {
      const req = makeReq(
        {},
        { decisionWithoutHearing: 'No', decisionWithoutHearingReason: 'Contest tenants application' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        decisionWithoutHearing: 'No',
        'decisionWithoutHearing.decisionWithoutHearingReason': 'Contest tenants application',
      });
    });

    it('prefers form data over the saved case', () => {
      const req = makeReq(
        {
          hearing: {
            decisionWithoutHearing: 'No',
            'decisionWithoutHearing.decisionWithoutHearingReason': 'Updated reasons',
          },
        },
        {
          decisionWithoutHearing: 'Yes',
          decisionWithoutHearingReason: 'Previously saved details',
        }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        decisionWithoutHearing: 'No',
        'decisionWithoutHearing.decisionWithoutHearingReason': 'Updated reasons',
      });
    });

    it('returns nothing when the question has not been answered', () => {
      expect(capturedConfig.getInitialFormData(makeReq())).toEqual({});
    });
  });
});
