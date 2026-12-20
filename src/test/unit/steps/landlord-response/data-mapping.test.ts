import { Request } from 'express';

import { prepareLandlordResponseDataForSave } from '../../../../main/steps/landlord-response/dataMapping';

import { PTCaseData } from '@services/ccd/ccdCase.interface';

const CASE_REF = '1234123412341234';
const SECTION_ID = 'yourResponse';

const buildReq = (stepData?: Record<string, unknown>, caseReference = CASE_REF): Request =>
  ({
    params: { caseReference },
    session: { formData: stepData ? { [caseReference]: { 'your-phone-number': stepData } } : {} },
  }) as unknown as Request;

const savedCase = (landlordPhoneNumber?: string, caseReference = CASE_REF): PTCaseData =>
  ({ caseReference, landlordResponse: { landlordPhoneNumber } }) as unknown as PTCaseData;

const expected = (landlordPhoneNumber?: string): Record<string, unknown> => ({
  landlordResponse: expect.objectContaining({ landlordPhoneNumber }),
});

const reqWithAnswers = (caseReference = CASE_REF, answers: Record<string, Record<string, unknown>> = {}): Request =>
  ({ params: { caseReference }, session: { formData: { [caseReference]: answers } } }) as unknown as Request;

const TENANCY = 'respondToTenantAnswersAboutTenancyDetails';
const TENANCY_DETAILS = 'respondToTenantAnswersAboutTenancyDetailsDescription';
const PROPERTY = 'respondToTenantAnswersAboutPropertyDetails';
const PROPERTY_DETAILS = 'respondToTenantAnswersAboutPropertyDetailsDescription';
const RENT = 'agreeWithRentProposedByTenant';
const RENT_DETAILS = 'landlordProposedRentAmountAndReasons';
const HARDSHIP = 'respondToTribunalAboutTenantExperiencingHardshipAnswers';
const HARDSHIP_DETAILS = 'tenantsAnswersExperiencingHardshipResponse';
const EXTRA = 'extraSupportRequired';
const EXTRA_DETAILS = 'extraSupportRequiredDetails';

describe('prepareLandlordResponseDataForSave', () => {
  describe('yourResponse', () => {
    it('maps the phone number from the session form data', () => {
      expect(
        prepareLandlordResponseDataForSave(SECTION_ID, buildReq({ landlordPhoneNumber: '07123 456789' }), undefined)
      ).toEqual(expected('07123 456789'));
    });

    it('prefers the session form data over the saved case', () => {
      expect(
        prepareLandlordResponseDataForSave(
          SECTION_ID,
          buildReq({ landlordPhoneNumber: '07123 456789' }),
          savedCase('01303 715342')
        )
      ).toEqual(expected('07123 456789'));
    });

    it('falls back to the saved phone number when the saved case matches the route', () => {
      expect(prepareLandlordResponseDataForSave(SECTION_ID, buildReq(), savedCase('01303 715342'))).toEqual(
        expected('01303 715342')
      );
    });

    it('does not use saved data from a different case', () => {
      expect(
        prepareLandlordResponseDataForSave(SECTION_ID, buildReq(), savedCase('01303 715342', '9999888877776666'))
      ).toEqual(expected(undefined));
    });

    it('maps undefined when there is no form data or saved case', () => {
      expect(prepareLandlordResponseDataForSave(SECTION_ID, buildReq(), undefined)).toEqual(expected(undefined));
    });
  });

  describe('yourResponse review answers', () => {
    const savedResponse = (landlordResponse: Record<string, unknown>) =>
      ({ caseReference: CASE_REF, landlordResponse }) as unknown as PTCaseData;

    it('sends both answers and their details from this session', () => {
      const req = reqWithAnswers(CASE_REF, {
        'review-tenancy-details': { [TENANCY]: 'Yes', [`${TENANCY}.${TENANCY_DETAILS}`]: 'Wrong start date' },
        'review-property-details': { [PROPERTY]: 'Yes', [`${PROPERTY}.${PROPERTY_DETAILS}`]: 'Only two bedrooms' },
      });

      expect(prepareLandlordResponseDataForSave('yourResponse', req, savedResponse({}))).toEqual({
        landlordResponse: {
          [TENANCY]: 'Yes',
          [TENANCY_DETAILS]: 'Wrong start date',
          [PROPERTY]: 'Yes',
          [PROPERTY_DETAILS]: 'Only two bedrooms',
          [RENT_DETAILS]: '',
          [HARDSHIP_DETAILS]: '',
          [EXTRA_DETAILS]: '',
        },
      });
    });

    it('falls back to the saved answers when this session has none', () => {
      const saved = savedResponse({
        [TENANCY]: 'No',
        [TENANCY_DETAILS]: '',
        [PROPERTY]: 'Yes',
        [PROPERTY_DETAILS]: 'Saved',
      });

      expect(prepareLandlordResponseDataForSave('yourResponse', reqWithAnswers(), saved)).toEqual({
        landlordResponse: {
          [TENANCY]: 'No',
          [TENANCY_DETAILS]: '',
          [PROPERTY]: 'Yes',
          [PROPERTY_DETAILS]: 'Saved',
          [RENT_DETAILS]: '',
          [HARDSHIP_DETAILS]: '',
          [EXTRA_DETAILS]: '',
        },
      });
    });

    it('sends empty details for a No so the saved details are cleared', () => {
      const req = reqWithAnswers(CASE_REF, {
        'review-property-details': { [PROPERTY]: 'No', [`${PROPERTY}.${PROPERTY_DETAILS}`]: '' },
      });
      const saved = savedResponse({ [PROPERTY]: 'Yes', [PROPERTY_DETAILS]: 'Old reasons' });

      const result = prepareLandlordResponseDataForSave('yourResponse', req, saved);
      expect(result.landlordResponse).toEqual(expect.objectContaining({ [PROPERTY]: 'No', [PROPERTY_DETAILS]: '' }));
    });

    it('sends empty details while a question has not been answered', () => {
      expect(prepareLandlordResponseDataForSave('yourResponse', reqWithAnswers(), savedResponse({}))).toEqual({
        landlordResponse: {
          [TENANCY]: undefined,
          [TENANCY_DETAILS]: '',
          [PROPERTY]: undefined,
          [PROPERTY_DETAILS]: '',
          [RENT_DETAILS]: '',
          [HARDSHIP_DETAILS]: '',
          [EXTRA_DETAILS]: '',
        },
      });
    });

    it('sends the proposed rent and reasons when the landlord does not agree', () => {
      const req = reqWithAnswers(CASE_REF, {
        'review-proposed-rent': { [RENT]: 'No', [`${RENT}.${RENT_DETAILS}`]: '950 a month' },
      });

      const result = prepareLandlordResponseDataForSave('yourResponse', req, savedResponse({}));
      expect(result.landlordResponse).toEqual(expect.objectContaining({ [RENT]: 'No', [RENT_DETAILS]: '950 a month' }));
    });

    it('falls back to the saved proposed rent and reasons for a No', () => {
      const saved = savedResponse({ [RENT]: 'No', [RENT_DETAILS]: 'Saved reasons' });

      const result = prepareLandlordResponseDataForSave('yourResponse', reqWithAnswers(), saved);
      expect(result.landlordResponse).toEqual(
        expect.objectContaining({ [RENT]: 'No', [RENT_DETAILS]: 'Saved reasons' })
      );
    });

    it('sends empty reasons when the landlord agrees so the saved reasons are cleared', () => {
      const req = reqWithAnswers(CASE_REF, { 'review-proposed-rent': { [RENT]: 'Yes' } });
      const saved = savedResponse({ [RENT]: 'No', [RENT_DETAILS]: 'Old reasons' });

      const result = prepareLandlordResponseDataForSave('yourResponse', req, saved);
      expect(result.landlordResponse).toEqual(expect.objectContaining({ [RENT]: 'Yes', [RENT_DETAILS]: '' }));
    });

    it('sends the hardship response when the landlord wants to respond', () => {
      const req = reqWithAnswers(CASE_REF, {
        hardship: { [HARDSHIP]: 'Yes', [`${HARDSHIP}.${HARDSHIP_DETAILS}`]: 'The tenant had a pay rise' },
      });

      const result = prepareLandlordResponseDataForSave('yourResponse', req, savedResponse({}));
      expect(result.landlordResponse).toEqual(
        expect.objectContaining({ [HARDSHIP]: 'Yes', [HARDSHIP_DETAILS]: 'The tenant had a pay rise' })
      );
    });

    it('sends an empty hardship response for a No so the saved response is cleared', () => {
      const req = reqWithAnswers(CASE_REF, { hardship: { [HARDSHIP]: 'No' } });
      const saved = savedResponse({ [HARDSHIP]: 'Yes', [HARDSHIP_DETAILS]: 'Old response' });

      const result = prepareLandlordResponseDataForSave('yourResponse', req, saved);
      expect(result.landlordResponse).toEqual(expect.objectContaining({ [HARDSHIP]: 'No', [HARDSHIP_DETAILS]: '' }));
    });

    it('sends an empty extra support details when the answer changes to No', () => {
      const req = reqWithAnswers(CASE_REF, {
        'extra-support': { [EXTRA]: 'No', [`${EXTRA}.${EXTRA_DETAILS}`]: '' },
      });
      const saved = savedResponse({ [EXTRA]: 'Yes', [EXTRA_DETAILS]: 'Large print' });

      const result = prepareLandlordResponseDataForSave('yourResponse', req, saved);
      expect(result.landlordResponse).toEqual(expect.objectContaining({ [EXTRA]: 'No', [EXTRA_DETAILS]: '' }));
    });

    it('does not use saved answers from a different case', () => {
      const other = {
        caseReference: '9999888877776666',
        landlordResponse: { [PROPERTY]: 'Yes' },
      } as unknown as PTCaseData;

      expect(prepareLandlordResponseDataForSave('yourResponse', reqWithAnswers(), other)).toEqual({
        landlordResponse: {
          [TENANCY]: undefined,
          [TENANCY_DETAILS]: '',
          [PROPERTY]: undefined,
          [PROPERTY_DETAILS]: '',
          [RENT_DETAILS]: '',
          [HARDSHIP_DETAILS]: '',
          [EXTRA_DETAILS]: '',
        },
      });
    });
    it('maps the corrected landlord address from session form data', () => {
      const req = reqWithAnswers(CASE_REF, {
        'landlords-address': {
          landlordAddressCorrect: 'No',
          'landlordAddressCorrect.addressLine1': '1 Main Street',
          'landlordAddressCorrect.addressLine2': 'Flat 2',
          'landlordAddressCorrect.postTown': 'London',
          'landlordAddressCorrect.county': 'Greater London',
          'landlordAddressCorrect.postcode': 'SW1A 1AA',
          'landlordAddressCorrect.country': 'GB',
        },
      });

      expect(prepareLandlordResponseDataForSave('yourResponse', req, savedResponse({}))).toEqual({
        landlordResponse: expect.objectContaining({
          landlordAddressCorrect: 'No',
          landlordAddress: {
            addressLine1: '1 Main Street',
            addressLine2: 'Flat 2',
            postTown: 'London',
            county: 'Greater London',
            postcode: 'SW1A 1AA',
            country: 'GB',
          },
        }),
      });
    });
  });

  it.each(['unknownSection', 'yourPhoneNumber'])('returns an empty object for the unmapped section %s', sectionId => {
    expect(
      prepareLandlordResponseDataForSave(sectionId, buildReq({ landlordPhoneNumber: '07123 456789' }), undefined)
    ).toEqual({});
  });
});
