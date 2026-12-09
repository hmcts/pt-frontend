import type { Request } from 'express';

import '../../../../main/steps/landlord-response/your-response/inspection/index';
import { createFormStep } from '@modules/steps';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
  getTranslationFunction: jest.fn(() => (key: string) => key),
}));

const CASE_REF = '1234123412341234';
const MAX_LENGTH = 500;
const MIN_LENGTH = 2;

describe('landlord-response inspection step', () => {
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
      capturedConfig.fields[0].options[1].subFields.noDecisionWithoutInspectionReason.validator(value);

    it('accepts a reason up to the max limit', () => {
      expect(validate('a'.repeat(MAX_LENGTH))).toBe(true);
    });

    it('returns the error key when the reason is too long', () => {
      expect(validate('a'.repeat(MAX_LENGTH + 1))).toBe('errors.noDecisionWithoutInspectionReason.invalidMaxLength');
    });

    it('accepts a reason down to the min limit', () => {
      expect(validate('a'.repeat(MIN_LENGTH))).toBe(true);
    });

    it('returns the error key when the reason is too short', () => {
      expect(validate('a'.repeat(MIN_LENGTH - 1))).toBe('errors.noDecisionWithoutInspectionReason.invalidMinLength');
    });

    it('configures the label and hint translation keys for the inspection reason subField', () => {
      const subField = capturedConfig.fields[0].options[1].subFields.noDecisionWithoutInspectionReason;

      expect(subField.translationKey).toEqual({
        label: 'options.noDecisionWithoutInspectionReason.label',
        hint: 'options.noDecisionWithoutInspectionReason.hint',
      });
    });
  });

  describe('isAnswered', () => {
    it('is not answered when nothing has been saved', () => {
      expect(capturedConfig.isAnswered(makeReq())).toBe(false);
      expect(capturedConfig.isAnswered(makeReq({}))).toBe(false);
    });

    it('is answered when the landlord selects Yes to a decision without an inspection', () => {
      expect(capturedConfig.isAnswered(makeReq({}, { agreeToDecisionWithoutInspection: 'Yes' }))).toBe(true);
    });

    it('is answered when the landlord selects No to a decision without an inspection, and provides a reason', () => {
      const req = makeReq(
        {},
        {
          agreeToDecisionWithoutInspection: 'No',
          noDecisionWithoutInspectionReason: 'I have my reasons',
        }
      );

      expect(capturedConfig.isAnswered(req)).toBe(true);
    });

    it('is not answered when the landlord selects No to a decision without an inspection, but provides no reason', () => {
      expect(capturedConfig.isAnswered(makeReq({}, { agreeToDecisionWithoutInspection: 'No' }))).toBe(false);
    });

    it('is not answered when the saved reason is longer than the limit', () => {
      const req = makeReq(
        {},
        {
          agreeToDecisionWithoutInspection: 'No',
          noDecisionWithoutInspectionReason: 'a'.repeat(MAX_LENGTH + 1),
        }
      );

      expect(capturedConfig.isAnswered(req)).toBe(false);
    });
  });

  describe('getInitialFormData', () => {
    it('returns the answers from the form data', () => {
      const req = makeReq({
        inspection: {
          agreeToDecisionWithoutInspection: 'No',
          'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'My reasons',
        },
      });

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        agreeToDecisionWithoutInspection: 'No',
        'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'My reasons',
      });
    });

    it('falls back to the saved case', () => {
      const req = makeReq(
        {},
        { agreeToDecisionWithoutInspection: 'No', noDecisionWithoutInspectionReason: 'Contest tenants application' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        agreeToDecisionWithoutInspection: 'No',
        'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'Contest tenants application',
      });
    });

    it('prefers form data over the saved case', () => {
      const req = makeReq(
        {
          inspection: {
            agreeToDecisionWithoutInspection: 'No',
            'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'Updated reasons',
          },
        },
        {
          agreeToDecisionWithoutInspection: 'Yes',
          noDecisionWithoutInspectionReason: 'Previously saved details',
        }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        agreeToDecisionWithoutInspection: 'No',
        'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'Updated reasons',
      });
    });

    it('returns nothing when the question has not been answered', () => {
      expect(capturedConfig.getInitialFormData(makeReq())).toEqual({});
    });
  });
});
