import type { Request } from 'express';

import { createFormStep } from '@modules/steps';

import './../../../../main/steps/landlord-response/your-response/landlords-address/index';

jest.mock('@modules/steps', () => ({
  ...jest.requireActual('@modules/steps'),
  createFormStep: jest.fn(),
}));

const CASE_REF = '1234123412341234';
const STEP_NAME = 'landlords-address';

describe('landlord-response landlords-address step', () => {
  const capturedConfig = (createFormStep as jest.Mock).mock.calls[0][0];

  const makeReq = (stepData: Record<string, unknown> = {}, ccdCase?: Record<string, unknown>): Request =>
    ({
      params: { caseReference: CASE_REF },
      session: { formData: { [CASE_REF]: { [STEP_NAME]: stepData } }, ccdCase },
    }) as unknown as Request;

  const isAnswered = (landlord?: Record<string, unknown>, landlordAddressCorrect?: string): boolean =>
    capturedConfig.isAnswered(
      makeReq({}, { landlordResponse: { landlordAddressCorrect }, landlordDetails: { landlord } })
    );

  describe('extendGetContent', () => {
    it('shows landlordaddress, skipping blank lines', () => {
      expect(
        capturedConfig.extendGetContent(
          makeReq(
            {},
            {
              landlordDetails: {
                landlord: {
                  addressLine1: '1 Main Street',
                  addressLine2: '',
                  postTown: 'London',
                  county: '',
                  postcode: 'SW1A 1AA',
                  country: 'GB',
                },
              },
            }
          )
        )
      ).toEqual({
        tenantLandlordAddressHtml: '1 Main Street<br>London<br>SW1A 1AA<br>GB',
      });
    });

    describe('isAnswered', () => {
      it('is not answered when nothing has been saved', () => {
        expect(isAnswered()).toBe(false);
        expect(isAnswered({})).toBe(false);
      });

      it('is answered when the landlord address is confirmed as correct', () => {
        expect(isAnswered(undefined, 'Yes')).toBe(true);
      });

      it('is answered when a corrected address has the first line, town and country', () => {
        expect(
          isAnswered(
            {
              addressLine1: '1 Main Street',
              postTown: 'London',
              country: 'GB',
            },
            'No'
          )
        ).toBe(true);
      });

      it.each([
        ['addressLine1', { postTown: 'London', country: 'GB' }],
        ['postTown', { addressLine1: '1 Main Street', country: 'GB' }],
        ['country', { addressLine1: '1 Main Street', postTown: 'London' }],
      ])('is not answered when %s is missing', (_missing, landlordAddress) => {
        expect(isAnswered(landlordAddress, 'No')).toBe(false);
      });
    });

    describe('validators', () => {
      const validatorFor = (name: string): ((value: unknown) => boolean | string) =>
        capturedConfig.fields[0].options.find((option: { value: string }) => option.value === 'No').subFields[name]
          .validator;

      it.each([
        ['addressLine1', 'errors.addressLine1.invalidMinLength'],
        ['addressLine2', 'errors.addressLine2.invalidMinLength'],
        ['postTown', 'errors.postTown.invalidMinLength'],
        ['county', 'errors.county.invalidMinLength'],
        ['country', 'errors.country.invalidMinLength'],
      ])('rejects character length under the set minimum (2) %s', (name, errorKey) => {
        expect(validatorFor(name)('ab')).toBe(true);
        expect(validatorFor(name)('a')).toBe(errorKey);
      });

      it.each([
        ['addressLine1', 'errors.addressLine1.invalidMaxLength', 100],
        ['addressLine2', 'errors.addressLine2.invalidMaxLength', 100],
        ['postTown', 'errors.postTown.invalidMaxLength', 100],
        ['county', 'errors.county.invalidMaxLength', 100],
        ['postcode', 'errors.postcode.invalidMaxLength', 16],
        ['country', 'errors.country.invalidMaxLength', 100],
      ])('rejects character length over the maximum %s', (name, errorKey, maxLength) => {
        expect(validatorFor(name)('a'.repeat(maxLength))).toBe(true);
        expect(validatorFor(name)('a'.repeat(maxLength + 1))).toBe(errorKey);
      });

      describe('beforeRedirect', () => {
        it('clears the address fields when the tenant address is confirmed as correct', () => {
          const stepData = {
            landlordAddressCorrect: 'Yes',
            'landlordAddressCorrect.addressLine1': '1 Main Street',
            'landlordAddressCorrect.addressLine2': 'Flat2',
            'landlordAddressCorrect.county': 'Greater London',
            'landlordAddressCorrect.postTown': 'London',
            'landlordAddressCorrect.postcode': 'SW1 1AA',
            'landlordAddressCorrect.country': 'GB',
          };

          capturedConfig.beforeRedirect(makeReq(stepData));

          expect(stepData).toEqual({
            landlordAddressCorrect: 'Yes',
          });
        });
      });

      it('keeps the address fields when tenant address is corrected', () => {
        const stepData = {
          landlordAddressCorrect: 'No',
          'landlordAddressCorrect.addressLine1': '1 Main Street',
          'landlordAddressCorrect.addressLine2': 'Flat2',
          'landlordAddressCorrect.county': 'Greater London',
          'landlordAddressCorrect.postTown': 'London',
          'landlordAddressCorrect.postcode': 'SW1 1AA',
          'landlordAddressCorrect.country': 'GB',
        };

        const expected = { ...stepData };

        capturedConfig.beforeRedirect(makeReq(stepData));

        expect(stepData).toEqual(expected);
      });

      describe('getInitialFormData', () => {
        it('returns the answers from the form data', () => {
          const req = makeReq({
            landlordAddressCorrect: 'No',
            'landlordAddressCorrect.addressLine1': '1 Main Street',
            'landlordAddressCorrect.addressLine2': 'Flat 2',
            'landlordAddressCorrect.postTown': 'London',
            'landlordAddressCorrect.county': 'Greater London',
            'landlordAddressCorrect.postcode': 'SW1A 1AA',
            'landlordAddressCorrect.country': 'GB',
          });

          expect(capturedConfig.getInitialFormData(req)).toEqual({
            landlordAddressCorrect: 'No',
            'landlordAddressCorrect.addressLine1': '1 Main Street',
            'landlordAddressCorrect.addressLine2': 'Flat 2',
            'landlordAddressCorrect.postTown': 'London',
            'landlordAddressCorrect.county': 'Greater London',
            'landlordAddressCorrect.postcode': 'SW1A 1AA',
            'landlordAddressCorrect.country': 'GB',
          });
        });

        it('falls back to the saved case', () => {
          const req = makeReq(
            {},
            {
              landlordResponse: {
                landlordAddressCorrect: 'No',
              },
              landlordDetails: {
                landlord: {
                  addressLine1: '1 Main Street',
                  addressLine2: 'Flat 2',
                  postTown: 'London',
                  county: 'Greater London',
                  postcode: 'SW1A 1AA',
                  country: 'GB',
                },
              },
            }
          );

          expect(capturedConfig.getInitialFormData(req)).toEqual({
            landlordAddressCorrect: 'No',
            'landlordAddressCorrect.addressLine1': '1 Main Street',
            'landlordAddressCorrect.addressLine2': 'Flat 2',
            'landlordAddressCorrect.postTown': 'London',
            'landlordAddressCorrect.county': 'Greater London',
            'landlordAddressCorrect.postcode': 'SW1A 1AA',
            'landlordAddressCorrect.country': 'GB',
          });
        });

        it('prefers form data over the saved case', () => {
          const req = makeReq(
            {
              landlordAddressCorrect: 'No',
              'landlordAddressCorrect.addressLine1': '2 New Street',
              'landlordAddressCorrect.postTown': 'Manchester',
              'landlordAddressCorrect.country': 'GB',
            },
            {
              landlordResponse: {
                landlordAddressCorrect: 'No',
                landlordAddress: {
                  addressLine1: '1 Main Street',
                  postTown: 'London',
                  country: 'GB',
                },
              },
            }
          );

          expect(capturedConfig.getInitialFormData(req)).toEqual({
            landlordAddressCorrect: 'No',
            'landlordAddressCorrect.addressLine1': '2 New Street',
            'landlordAddressCorrect.postTown': 'Manchester',
            'landlordAddressCorrect.country': 'GB',
          });
        });

        it('returns nothing when the question has not been answered', () => {
          expect(capturedConfig.getInitialFormData(makeReq())).toEqual({});
        });
      });
    });
  });
});
