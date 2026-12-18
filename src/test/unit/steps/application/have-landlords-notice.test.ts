import type { Request } from 'express';

import { createFormStep } from '@modules/steps';

import './../../../../main/steps/application/application-documents/landlords-notice/have-landlords-notice/index';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
}));

const CASE_REF = '1234123412341234';

describe('application have-landlords-notice step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  const makeReq = (
    formData: Record<string, unknown> = {},
    receivedLandlordNoticeProposingNewRent?: Record<string, unknown>
  ): Request =>
    ({
      params: { caseReference: CASE_REF },
      session: {
        formData: { [CASE_REF]: formData },
        ccdCase: { noticeOfRentIncreaseDetails: receivedLandlordNoticeProposingNewRent },
      },
    }) as unknown as Request;

  describe('isAnswered', () => {
    const isAnswered = (receivedLandlordNoticeProposingNewRent?: Record<string, unknown>): boolean =>
      capturedConfig.isAnswered(makeReq({}, receivedLandlordNoticeProposingNewRent));

    it('is not answered when nothing has been saved', () => {
      expect(isAnswered()).toBe(false);
      expect(isAnswered({})).toBe(false);
    });

    it('is answered when the citizen has a copy of the agreement', () => {
      expect(isAnswered({ receivedLandlordNoticeProposingNewRent: 'Yes' })).toBe(true);
    });

    it('is answered when the citizen has no copy and gave a reason', () => {
      expect(
        isAnswered({
          receivedLandlordNoticeProposingNewRent: 'No',
          noUploadOfNoticeProposingNewRentReason: 'Never given one',
        })
      ).toBe(true);
    });

    it('is not answered when the citizen has no copy and the reason is missing or too long/short', () => {
      expect(isAnswered({ receivedLandlordNoticeProposingNewRent: 'No' })).toBe(false);
      expect(
        isAnswered({
          receivedLandlordNoticeProposingNewRent: 'No',
          noUploadOfNoticeProposingNewRentReason: 'a'.repeat(501),
        })
      ).toBe(false);
      expect(
        isAnswered({
          receivedLandlordNoticeProposingNewRent: 'No',
          noUploadOfNoticeProposingNewRentReason: 'a'.repeat(1),
        })
      ).toBe(false);
    });
  });

  describe('reason validator', () => {
    const validate = (value: unknown): boolean | string =>
      capturedConfig.fields[0].options[1].subFields.noUploadOfNoticeProposingNewRentReason.validator(value);

    it('accepts a reason up to the maximum length', () => {
      expect(validate('a'.repeat(500))).toBe(true);
    });

    it('returns the invalid error key when the reason is too long', () => {
      expect(validate('a'.repeat(501))).toBe('errors.noUploadOfNoticeProposingNewRentReason.invalidMaxLength');
    });

    it('returns the invalid error key when the reason is too short', () => {
      expect(validate('a'.repeat(1))).toBe('errors.noUploadOfNoticeProposingNewRentReason.invalidMinLength');
    });
  });

  describe('getInitialFormData', () => {
    it('returns the answers from the form data', () => {
      const req = makeReq(
        {
          'have-landlords-notice': {
            receivedLandlordNoticeProposingNewRent: 'No',
            'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason': 'From the form',
          },
        },
        { receivedLandlordNoticeProposingNewRent: 'Yes', noUploadOfNoticeProposingNewRentReason: 'From the case' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        receivedLandlordNoticeProposingNewRent: 'No',
        'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason': 'From the form',
      });
    });

    it('falls back to the saved case', () => {
      const req = makeReq(
        {},
        { receivedLandlordNoticeProposingNewRent: 'No', noUploadOfNoticeProposingNewRentReason: 'From the case' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({
        receivedLandlordNoticeProposingNewRent: 'No',
        'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason': 'From the case',
      });
    });

    it('returns nothing when the question has not been answered', () => {
      expect(capturedConfig.getInitialFormData(makeReq())).toEqual({});
    });

    it('does not prefill the saved reason when the answer in the session is Yes', () => {
      const req = makeReq(
        { 'have-landlords-notice': { receivedLandlordNoticeProposingNewRent: 'Yes' } },
        { receivedLandlordNoticeProposingNewRent: 'No', noUploadOfNoticeProposingNewRentReason: 'Stale case reason' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({ receivedLandlordNoticeProposingNewRent: 'Yes' });
    });

    it('does not prefill the saved reason when the saved answer is Yes', () => {
      const req = makeReq(
        {},
        { receivedLandlordNoticeProposingNewRent: 'Yes', noUploadOfNoticeProposingNewRentReason: 'Stale case reason' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({ receivedLandlordNoticeProposingNewRent: 'Yes' });
    });

    it('does not bring back an emptied reason from the saved case', () => {
      const req = makeReq(
        {
          'have-landlords-notice': {
            receivedLandlordNoticeProposingNewRent: 'No',
            'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason': '',
          },
        },
        { receivedLandlordNoticeProposingNewRent: 'No', noUploadOfNoticeProposingNewRentReason: 'Stale case reason' }
      );

      expect(capturedConfig.getInitialFormData(req)).toEqual({ receivedLandlordNoticeProposingNewRent: 'No' });
    });
  });

  describe('beforeRedirect', () => {
    const stepName = 'have-landlords-notice';
    const reasonField = 'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason';
    const run = (stepData: Record<string, unknown>): Record<string, unknown> => {
      const req = makeReq({ [stepName]: stepData });
      capturedConfig.beforeRedirect(req);
      return stepData;
    };

    it('keeps the reason when the answer is No', () => {
      expect(run({ receivedLandlordNoticeProposingNewRent: 'No', [reasonField]: 'some text' })).toEqual({
        receivedLandlordNoticeProposingNewRent: 'No',
        [reasonField]: 'some text',
      });
    });

    it('clears the previously saved reason when the answer changes to Yes', () => {
      expect(run({ receivedLandlordNoticeProposingNewRent: 'Yes', [reasonField]: 'stale text' })).toEqual({
        receivedLandlordNoticeProposingNewRent: 'Yes',
      });
    });
  });
});
