import { Request } from 'express';

import { prepareApplicationDataForSave } from '../../../../main/steps/application/dataMapping';

import { PTCaseData } from '@services/ccd/ccdCase.interface';

const CASE_REF = '1234123412341234';

describe('prepareApplicationDataForSave', () => {
  describe('contactPreferences data mapping', () => {
    it('should correctly map data for contact preferences section when values are present in the form data', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'text-updates': {
                textUpdates: 'Yes',
                'textUpdates.textUpdatesPhoneNumber': '+447777777777',
              },
              'contact-by-phone': {
                phoneNumberForCalls: '07777777774',
              },
            },
          },
        },
      } as unknown as Request;

      const ccdCaseData = {} as unknown as PTCaseData;

      const sectionId = 'contactPreferences';

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        applicantContactPreferences: {
          phoneNumberForCalls: '07777777774',
          textUpdates: 'Yes',
          textUpdatesPhoneNumber: '+447777777777',
        },
      });
    });
    it('should correctly map data for contact preferences section based on ccd case data values where form data not present', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'text-updates': {
                textUpdates: 'No',
                'textUpdates.textUpdatesPhoneNumber': '',
              },
            },
          },
        },
      } as unknown as Request;

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        applicantContactPreferences: {
          contactByText: 'Yes',
          textUpdatesPhoneNumber: '+447777777222',
          phoneNumber: '07777777774',
        },
      } as unknown as PTCaseData;

      const sectionId = 'contactPreferences';

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        applicantContactPreferences: {
          phoneNumberForCalls: '07777777774',
          textUpdates: 'No',
        },
      });
    });
    it('should correctly map data for text updates when previously answered as no', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'text-updates': {
                textUpdates: 'Yes',
                'textUpdates.textUpdatesPhoneNumber': '+447777777777',
              },
              'contact-by-phone': {
                phoneNumberForCalls: '07777766666',
              },
            },
          },
        },
      } as unknown as Request;

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        applicantContactPreferences: {
          contactByText: 'No',
          textUpdatesPhoneNumber: null,
          phoneNumber: '07777777774',
        },
      } as unknown as PTCaseData;

      const sectionId = 'contactPreferences';

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        applicantContactPreferences: {
          phoneNumberForCalls: '07777766666',
          textUpdates: 'Yes',
          textUpdatesPhoneNumber: '+447777777777',
        },
      });
    });
    it('should appropriately map the data if nothing present in form data or case data', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'text-updates': {
                textUpdates: undefined,
                'textUpdates.textUpdatesPhoneNumber': undefined,
              },
              'contact-by-phone': {
                phoneNumberForCalls: undefined,
              },
            },
          },
        },
      } as unknown as Request;

      const ccdCaseData = {} as unknown as PTCaseData;

      const sectionId = 'contactPreferences';

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        applicantContactPreferences: {
          phoneNumberForCalls: undefined,
          textUpdates: undefined,
          textUpdatesPhoneNumber: undefined,
        },
      });
    });
  });

  describe('rentDetails data mapping for the current rent questions', () => {
    const sectionId = 'rentDetails';

    const reqWith = (formData: Record<string, unknown>): Request =>
      ({
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: formData } },
      }) as unknown as Request;

    const rentDetailsFrom = (mapped: Record<string, unknown>): Record<string, unknown> =>
      (mapped as { rentDetails: Record<string, unknown> }).rentDetails;

    it('should map the section from form data', () => {
      const mockReq = reqWith({
        'tribunal-previously-determined-rent': {
          tribunalPreviouslyDeterminedTenancyRent: 'Yes',
          'tribunalPreviouslyDeterminedTenancyRent.previousTribunalCaseReference': 'LON/00AD/SMO/2023/0001',
        },
        'rent-payment-frequency': {
          rentPaymentFrequency: 'monthly',
          'rentPaymentFrequency.rentCostMonthly': '1000',
        },
        'rent-includes-council-tax': { rentIncludesCouncilTax: 'Yes' },
        'council-tax-frequency': {
          councilTaxFrequency: 'other',
          'councilTaxFrequency.councilTaxFrequencyAndCostDetails': 'Paid quarterly',
        },
        'rent-inclusive-of-utility-charges': { rentInclusiveOfUtilityCharges: 'Yes' },
        'utilities-paid-frequency': {
          utilitiesPaidFrequency: 'weekly',
          'utilitiesPaidFrequency.utilitiesPaidCostWeekly': '25.50',
        },
        'current-tenancy-start-date': { currentTenancyStartDate: { day: '1', month: '2', year: '2000' } },
        'tenancy-end-date': { currentTenancyEndDate: { day: '31', month: '12', year: '2027' } },
        'current-tenancy-replace-original-tenancy': {
          currentTenancyReplaceOriginalTenancy: 'Yes',
          'currentTenancyReplaceOriginalTenancy.originalTenancyStartDate-day': '5',
          'currentTenancyReplaceOriginalTenancy.originalTenancyStartDate-month': '6',
          'currentTenancyReplaceOriginalTenancy.originalTenancyStartDate-year': '1999',
        },
        'other-household-management-charges': { anyOtherHouseholdManagementCharges: 'Yes' },
        'other-household-management-charges-details': { otherHouseholdManagementChargesDetails: 'Maintenance' },
        'additional-rental-service-charges-vary': {
          additionalRentalServiceChargesVary: 'Yes',
          'additionalRentalServiceChargesVary.varyingAdditionalRentalServiceChargesDetails': 'They vary',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(rentDetailsFrom(mappedData)).toMatchObject({
        tribunalPreviouslyDeterminedTenancyRent: 'Yes',
        previousTribunalCaseReference: 'LON/00AD/SMO/2023/0001',
        rentPaymentFrequency: 'monthly',
        rentCostMonthly: 1000,
        rentIncludesCouncilTax: 'Yes',
        councilTaxFrequency: 'other',
        councilTaxFrequencyAndCostDetails: 'Paid quarterly',
        rentInclusiveOfUtilityCharges: 'Yes',
        utilitiesPaidFrequency: 'weekly',
        utilitiesPaidCostWeekly: 25.5,
        currentTenancyStartDate: '2000-02-01',
        currentTenancyEndDate: '2027-12-31',
        currentTenancyReplaceOriginalTenancy: 'Yes',
        originalTenancyStartDate: '1999-06-05',
        anyOtherHouseholdManagementCharges: 'Yes',
        otherHouseholdManagementChargesDetails: 'Maintenance',
        additionalRentalServiceChargesVary: 'Yes',
        varyingAdditionalRentalServiceChargesDetails: 'They vary',
      });
    });

    it('should fall back to the saved case and strip the time from its dates', () => {
      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        rentDetails: {
          tribunalPreviouslyDeterminedTenancyRent: 'Yes',
          previousTribunalCaseReference: 'LON/00AD/SMO/2023/0002',
          rentPaymentFrequency: 'yearly',
          rentCostYearly: 20000,
          rentIncludesCouncilTax: 'Yes',
          councilTaxFrequency: 'weekly',
          councilTaxCostWeekly: 12,
          rentInclusiveOfUtilityCharges: 'Yes',
          utilitiesPaidFrequency: 'monthly',
          utilitiesCostMonthly: 80,
          currentTenancyStartDate: '2000-01-01T00:00:00',
          currentTenancyEndDate: '2027-01-01T00:00:00',
          currentTenancyReplaceOriginalTenancy: 'Yes',
          originalTenancyStartDate: '1999-01-01T00:00:00',
          anyOtherHouseholdManagementCharges: 'Yes',
          otherHouseholdManagementChargesDetails: 'Other charges',
          additionalRentalServiceChargesVary: 'Yes',
          varyingAdditionalRentalServiceChargesDetails: 'Charge details',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, reqWith({}), ccdCaseData);

      expect(rentDetailsFrom(mappedData)).toMatchObject({
        previousTribunalCaseReference: 'LON/00AD/SMO/2023/0002',
        rentPaymentFrequency: 'yearly',
        rentCostYearly: 20000,
        councilTaxFrequency: 'weekly',
        councilTaxCostWeekly: 12,
        utilitiesPaidFrequency: 'monthly',
        utilitiesPaidCostMonthly: 80,
        currentTenancyStartDate: '2000-01-01',
        currentTenancyEndDate: '2027-01-01',
        originalTenancyStartDate: '1999-01-01',
        otherHouseholdManagementChargesDetails: 'Other charges',
        varyingAdditionalRentalServiceChargesDetails: 'Charge details',
      });
    });

    it('should prefer form data over the saved case', () => {
      const mockReq = reqWith({
        'rent-payment-frequency': {
          rentPaymentFrequency: 'weekly',
          'rentPaymentFrequency.rentCostWeekly': '150',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        rentDetails: {
          rentPaymentFrequency: 'yearly',
          rentCostWeekly: 999,
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(rentDetailsFrom(mappedData)).toMatchObject({
        rentPaymentFrequency: 'weekly',
        rentCostWeekly: 150,
      });
    });

    it('should omit conditional answers when their parent answer is not Yes', () => {
      const mockReq = reqWith({
        'tribunal-previously-determined-rent': { tribunalPreviouslyDeterminedTenancyRent: 'No' },
        'rent-includes-council-tax': { rentIncludesCouncilTax: 'No' },
        'rent-inclusive-of-utility-charges': { rentInclusiveOfUtilityCharges: 'No' },
        'current-tenancy-replace-original-tenancy': { currentTenancyReplaceOriginalTenancy: 'NotSure' },
        'other-household-management-charges': { anyOtherHouseholdManagementCharges: 'No' },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        rentDetails: {
          previousTribunalCaseReference: 'LON/00AD/SMO/2023/0001',
          councilTaxFrequency: 'weekly',
          councilTaxCostWeekly: 12,
          councilTaxFrequencyAndCostDetails: 'Paid quarterly',
          utilitiesPaidFrequency: 'monthly',
          utilitiesCostMonthly: 80,
          utilitiesPaidFrequencyAndCostDetails: 'Paid with the rent',
          originalTenancyStartDate: '1999-01-01T00:00:00',
          otherHouseholdManagementChargesDetails: 'Other charges',
          additionalRentalServiceChargesVary: 'Yes',
          varyingAdditionalRentalServiceChargesDetails: 'Charge details',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);
      const rentDetails = rentDetailsFrom(mappedData);

      expect(rentDetails.tribunalPreviouslyDeterminedTenancyRent).toBe('No');
      expect(rentDetails.previousTribunalCaseReference).toBeUndefined();
      expect(rentDetails.councilTaxFrequency).toBeUndefined();
      expect(rentDetails.councilTaxCostWeekly).toBeUndefined();
      expect(rentDetails.councilTaxFrequencyAndCostDetails).toBeUndefined();
      expect(rentDetails.utilitiesPaidFrequency).toBeUndefined();
      expect(rentDetails.utilitiesPaidCostMonthly).toBeUndefined();
      expect(rentDetails.utilitiesPaidFrequencyAndCostDetails).toBeUndefined();
      expect(rentDetails.originalTenancyStartDate).toBeUndefined();
      expect(rentDetails.otherHouseholdManagementChargesDetails).toBeUndefined();
      expect(rentDetails.additionalRentalServiceChargesVary).toBeUndefined();
      expect(rentDetails.varyingAdditionalRentalServiceChargesDetails).toBeUndefined();
    });

    it('should omit the varying charges details when the charges do not vary', () => {
      const mockReq = reqWith({
        'other-household-management-charges': { anyOtherHouseholdManagementCharges: 'Yes' },
        'additional-rental-service-charges-vary': {
          additionalRentalServiceChargesVary: 'No',
          'additionalRentalServiceChargesVary.varyingAdditionalRentalServiceChargesDetails': 'They vary',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);
      const rentDetails = rentDetailsFrom(mappedData);

      expect(rentDetails.additionalRentalServiceChargesVary).toBe('No');
      expect(rentDetails.varyingAdditionalRentalServiceChargesDetails).toBeUndefined();
    });

    it('should leave amounts undefined when they are empty or not numeric', () => {
      const mockReq = reqWith({
        'rent-payment-frequency': {
          rentPaymentFrequency: 'weekly',
          'rentPaymentFrequency.rentCostWeekly': '',
          'rentPaymentFrequency.rentCostMonthly': 'not-a-number',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);
      const rentDetails = rentDetailsFrom(mappedData);

      expect(rentDetails.rentCostWeekly).toBeUndefined();
      expect(rentDetails.rentCostMonthly).toBeUndefined();
    });

    it('should leave dates undefined when any part is missing', () => {
      const mockReq = reqWith({
        'current-tenancy-start-date': { currentTenancyStartDate: { day: '1', month: '', year: '2000' } },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(rentDetailsFrom(mappedData).currentTenancyStartDate).toBeUndefined();
    });
  });

  describe('rentDetails data mapping for the market rent questions', () => {
    const sectionId = 'rentDetails';

    const reqWith = (formData: Record<string, unknown>): Request =>
      ({
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: formData } },
      }) as unknown as Request;

    const rentDetailsFrom = (mapped: Record<string, unknown>): Record<string, unknown> =>
      (mapped as { rentDetails: Record<string, unknown> }).rentDetails;

    it('should save the current rent and market rent answers together', () => {
      const mockReq = reqWith({
        'rent-payment-frequency': {
          rentPaymentFrequency: 'monthly',
          'rentPaymentFrequency.rentCostMonthly': '1000',
        },
        'proposed-market-rent': {
          applicantSuggestedMarketRent: '950',
          applicantSuggestedMarketRentFrequency: 'monthly',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(rentDetailsFrom(mappedData)).toMatchObject({
        rentPaymentFrequency: 'monthly',
        rentCostMonthly: 1000,
        applicantSuggestedMarketRent: 950,
        applicantSuggestedMarketRentFrequency: 'monthly',
      });
    });

    it('should map the market rent from form data as a number', () => {
      const mockReq = reqWith({
        'proposed-market-rent': { applicantSuggestedMarketRent: '1200.50' },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(rentDetailsFrom(mappedData)).toEqual({ applicantSuggestedMarketRent: 1200.5 });
    });

    it('should fall back to the saved case', () => {
      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        rentDetails: { applicantSuggestedMarketRent: 900 },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, reqWith({}), ccdCaseData);

      expect(rentDetailsFrom(mappedData)).toEqual({ applicantSuggestedMarketRent: 900 });
    });

    it('should prefer form data over the saved case', () => {
      const mockReq = reqWith({
        'proposed-market-rent': { applicantSuggestedMarketRent: '1500' },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        rentDetails: { applicantSuggestedMarketRent: 900 },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(rentDetailsFrom(mappedData)).toEqual({ applicantSuggestedMarketRent: 1500 });
    });

    it('should leave the market rent undefined when it is empty or not numeric', () => {
      const empty = prepareApplicationDataForSave(
        sectionId,
        reqWith({ 'proposed-market-rent': { applicantSuggestedMarketRent: '' } }),
        {} as unknown as PTCaseData
      );
      const notANumber = prepareApplicationDataForSave(
        sectionId,
        reqWith({ 'proposed-market-rent': { applicantSuggestedMarketRent: 'not-a-number' } }),
        {} as unknown as PTCaseData
      );

      expect(rentDetailsFrom(empty).applicantSuggestedMarketRent).toBeUndefined();
      expect(rentDetailsFrom(notANumber).applicantSuggestedMarketRent).toBeUndefined();
    });

    it('should map the frequency and the other details when other is selected', () => {
      const mockReq = reqWith({
        'proposed-market-rent': {
          applicantSuggestedMarketRentFrequency: 'other',
          'applicantSuggestedMarketRentFrequency.applicantSuggestedMarketRentFrequencyOther': 'Every 4 weeks',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(rentDetailsFrom(mappedData)).toEqual({
        applicantSuggestedMarketRentFrequency: 'other',
        applicantSuggestedMarketRentFrequencyOther: 'Every 4 weeks',
      });
    });

    it('should leave out saved other details when a different frequency is selected', () => {
      const mockReq = reqWith({
        'proposed-market-rent': { applicantSuggestedMarketRentFrequency: 'monthly' },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        rentDetails: {
          applicantSuggestedMarketRentFrequency: 'other',
          applicantSuggestedMarketRentFrequencyOther: 'Every 4 weeks',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(rentDetailsFrom(mappedData).applicantSuggestedMarketRentFrequency).toBe('monthly');
      expect(rentDetailsFrom(mappedData).applicantSuggestedMarketRentFrequencyOther).toBeUndefined();
    });
  });

  describe('yourTenancyAgreement data mapping', () => {
    it('should correctly map data when values are present in the form data', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'have-tenancy-agreement': {
                copyOfTenancyAgreement: 'No',
                'copyOfTenancyAgreement.noTenancyAgreementReason': 'I never received one',
              },
            },
          },
        },
      } as unknown as Request;

      const mappedData = prepareApplicationDataForSave('yourTenancyAgreement', mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        tenancyAgreementDetails: {
          copyOfTenancyAgreement: 'No',
          noTenancyAgreementReason: 'I never received one',
        },
      });
    });

    it('should clear noTenancyAgreementReason when answered Yes', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'have-tenancy-agreement': {
                copyOfTenancyAgreement: 'Yes',
                'copyOfTenancyAgreement.noTenancyAgreementReason': 'stale reason',
              },
            },
          },
        },
      } as unknown as Request;

      const mappedData = prepareApplicationDataForSave('yourTenancyAgreement', mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        tenancyAgreementDetails: {
          copyOfTenancyAgreement: 'Yes',
          noTenancyAgreementReason: undefined,
        },
      });
    });

    it('should fall back to saved case data when form data is not present', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'have-tenancy-agreement': {},
            },
          },
        },
      } as unknown as Request;

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        tenancyAgreementDetails: {
          copyOfTenancyAgreement: 'No',
          noTenancyAgreementReason: 'Lost the agreement',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave('yourTenancyAgreement', mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        tenancyAgreementDetails: {
          copyOfTenancyAgreement: 'No',
          noTenancyAgreementReason: 'Lost the agreement',
        },
      });
    });
  });

  describe('propertyInspection data mapping', () => {
    it('should map both answers', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'property-inspection': {
                agreeToDecisionWithoutInspection: 'No',
                'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'Damp in the bedroom',
              },
              hearing: {
                hearingRequested: 'Yes',
                'hearingRequested.reasonHearingRequested': 'I want to attend',
              },
            },
          },
        },
      } as unknown as Request;

      const mappedData = prepareApplicationDataForSave('propertyInspection', mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        hearingInspectionDetails: {
          agreeToDecisionWithoutInspection: 'No',
          noDecisionWithoutInspectionReason: 'Damp in the bedroom',
          hearingRequested: 'Yes',
          reasonHearingRequested: 'I want to attend',
        },
      });
    });

    it('should clear both reasons when no inspection or hearing is needed', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'property-inspection': {
                agreeToDecisionWithoutInspection: 'Yes',
                'agreeToDecisionWithoutInspection.noDecisionWithoutInspectionReason': 'stale reason',
              },
              hearing: {
                hearingRequested: 'No',
                'hearingRequested.reasonHearingRequested': 'stale reason',
              },
            },
          },
        },
      } as unknown as Request;

      const mappedData = prepareApplicationDataForSave('propertyInspection', mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        hearingInspectionDetails: {
          agreeToDecisionWithoutInspection: 'Yes',
          noDecisionWithoutInspectionReason: undefined,
          hearingRequested: 'No',
          reasonHearingRequested: undefined,
        },
      });
    });

    it('should fall back to saved case data when form data is not present', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: {} } },
      } as unknown as Request;

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        hearingInspectionDetails: {
          agreeToDecisionWithoutInspection: 'No',
          noDecisionWithoutInspectionReason: 'Damp in the bedroom',
          hearingRequested: 'Yes',
          reasonHearingRequested: 'I want to attend',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave('propertyInspection', mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        hearingInspectionDetails: {
          agreeToDecisionWithoutInspection: 'No',
          noDecisionWithoutInspectionReason: 'Damp in the bedroom',
          hearingRequested: 'Yes',
          reasonHearingRequested: 'I want to attend',
        },
      });
    });
  });

  describe('extraSupport data mapping', () => {
    const sectionId = 'extraSupport';

    const reqWith = (formData: Record<string, unknown>): Request =>
      ({
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: formData } },
      }) as unknown as Request;

    it('should map the extra support answer and details from form data', () => {
      const mockReq = reqWith({
        'extra-support': {
          extraSupport: 'Yes',
          'extraSupport.extraSupportDetails': 'Communication difficulties',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        extraSupportDetails: {
          extraSupportRequired: 'Yes',
          extraSupportRequiredDetails: 'Communication difficulties',
        },
      });
    });

    it('should fall back to saved case data when form data is not present', () => {
      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        extraSupportDetails: {
          extraSupportRequired: 'Yes',
          extraSupportRequiredDetails: 'Communication difficulties',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, reqWith({}), ccdCaseData);

      expect(mappedData).toEqual({
        extraSupportDetails: {
          extraSupportRequired: 'Yes',
          extraSupportRequiredDetails: 'Communication difficulties',
        },
      });
    });

    it('should prefer form data over saved case data', () => {
      const mockReq = reqWith({
        'extra-support': {
          extraSupport: 'Yes',
          'extraSupport.extraSupportDetails': 'Updated communication requirements',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        extraSupportDetails: {
          extraSupportRequired: 'Yes',
          extraSupportRequiredDetails: 'Previous details',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        extraSupportDetails: {
          extraSupportRequired: 'Yes',
          extraSupportRequiredDetails: 'Updated communication requirements',
        },
      });
    });

    it('should clear previously saved details when support is not required', () => {
      const mockReq = reqWith({
        'extra-support': {
          extraSupport: 'No',
          'extraSupport.extraSupportDetails': 'stale reason',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        extraSupportDetails: {
          extraSupportRequired: 'Yes',
          extraSupportRequiredDetails: 'Previously saved details',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        extraSupportDetails: {
          extraSupportRequired: 'No',
          extraSupportRequiredDetails: undefined,
        },
      });
    });
  });

  describe('propertyDetails data mapping', () => {
    const sectionId = 'propertyDetails';

    const reqWith = (formData: Record<string, unknown>): Request =>
      ({
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: formData } },
      }) as unknown as Request;

    const propertyDetailsFrom = (mapped: Record<string, unknown>): Record<string, unknown> =>
      (mapped as { propertyDetails: Record<string, unknown> }).propertyDetails;

    it('should map property details from form data', () => {
      const mockReq = reqWith({
        'property-address': {
          addressLine1: '10 High Street',
          addressLine2: 'Flat 2',
          postTown: 'London',
          county: 'Greater London',
          postcode: 'SW1A 1AA',
        },
        'what-are-you-renting': {
          propertyType: 'room',
          'propertyType.roomDescription': 'A furnished bedroom',
        },
        'floor-plan-of-property': {
          propertyFloorPlanAvailable: 'No',
          'propertyFloorPlanAvailable.floorPlanManualDetails': 'Two bedrooms and a shared kitchen',
        },
        'indoor-features': {
          indoorFeatures: 'Central heating, double glazing',
        },
        'does-the-tenancy-include-other-facilities': {
          otherFacilitiesAvailable: 'Yes',
          'otherFacilitiesAvailable.otherFacilitiesDetails': 'Garden and parking',
        },
        'do-you-share-the-property-with-landlord': {
          sharePropertyWithLandlord: 'Yes',
          'sharePropertyWithLandlord.sharePropertyWithLandlordDetails': 'The landlord lives upstairs',
        },
        'furniture-provided-tenancy': {
          furnitureProvidedInTenancy: 'Yes',
          'furnitureProvidedInTenancy.furnitureProvidedInTenancyDetails': 'Bed, wardrobe and desk',
        },
        'services-provided-tenancy': {
          additionalServicesProvidedInTenancy: 'Yes',
          'additionalServicesProvidedInTenancy.additionalServicesProvidedInTenancyDetails': 'Weekly cleaning',
        },
        'what-repairs-landlord-responsibility': {
          landlordRepairsDetails: 'Roof and boiler repairs',
        },
        'what-repairs-tenant-responsibility': {
          tenantRepairsDetails: 'Minor internal repairs',
        },
        'repairs-and-improvements': {
          anyTenantsMadePropertyRepairs: 'Yes',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toEqual({
        addressLine1: '10 High Street',
        addressLine2: 'Flat 2',
        postTown: 'London',
        county: 'Greater London',
        postcode: 'SW1A 1AA',
        propertyType: 'room',
        rentingRoomDetails: 'A furnished bedroom',
        rentingFlatDetails: undefined,
        otherMethodRentingDetails: undefined,
        propertyFloorPlanAvailable: 'No',
        floorPlanManualDetails: 'Two bedrooms and a shared kitchen',
        indoorFeatures: 'Central heating, double glazing',
        otherFacilitiesAvailable: 'Yes',
        otherFacilitiesDetails: 'Garden and parking',
        sharePropertyWithLandlord: 'Yes',
        sharePropertyWithLandlordDetails: 'The landlord lives upstairs',
        furnitureProvidedInTenancy: 'Yes',
        furnitureProvidedInTenancyDetails: 'Bed, wardrobe and desk',
        additionalServicesProvidedInTenancy: 'Yes',
        additionalServicesProvidedInTenancyDetails: 'Weekly cleaning',
        landlordRepairsDetails: 'Roof and boiler repairs',
        tenantRepairsDetails: 'Minor internal repairs',
        anyTenantsMadePropertyRepairs: 'Yes',
      });
    });

    it('should fall back to saved case data when form data is not present', () => {
      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          addressLine1: '20 High Street',
          addressLine2: 'Apartment 3',
          postTown: 'Manchester',
          county: 'Lancashire',
          postcode: 'M1 1AA',
          propertyType: 'flat',
          rentingFlatDetails: 'Second floor',
          propertyFloorPlanAvailable: 'No',
          floorPlanManualDetails: 'Two bedrooms and one bathroom',
          indoorFeatures: 'Double glazing',
          otherFacilitiesAvailable: 'Yes',
          otherFacilitiesDetails: 'Communal garden',
          sharePropertyWithLandlord: 'Yes',
          sharePropertyWithLandlordDetails: 'Landlord occupies the ground floor',
          furnitureProvidedInTenancy: 'Yes',
          furnitureProvidedInTenancyDetails: 'Fully furnished',
          additionalServicesProvidedInTenancy: 'Yes',
          additionalServicesProvidedInTenancyDetails: 'Cleaning service',
          landlordRepairsDetails: 'Structural repairs',
          tenantRepairsDetails: 'Minor repairs',
          anyTenantsMadePropertyRepairs: 'Yes',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, reqWith({}), ccdCaseData);

      expect(propertyDetailsFrom(mappedData)).toEqual({
        addressLine1: '20 High Street',
        addressLine2: 'Apartment 3',
        postTown: 'Manchester',
        county: 'Lancashire',
        postcode: 'M1 1AA',
        propertyType: 'flat',
        rentingRoomDetails: undefined,
        rentingFlatDetails: 'Second floor',
        otherMethodRentingDetails: undefined,
        propertyFloorPlanAvailable: 'No',
        floorPlanManualDetails: 'Two bedrooms and one bathroom',
        indoorFeatures: 'Double glazing',
        otherFacilitiesAvailable: 'Yes',
        otherFacilitiesDetails: 'Communal garden',
        sharePropertyWithLandlord: 'Yes',
        sharePropertyWithLandlordDetails: 'Landlord occupies the ground floor',
        furnitureProvidedInTenancy: 'Yes',
        furnitureProvidedInTenancyDetails: 'Fully furnished',
        additionalServicesProvidedInTenancy: 'Yes',
        additionalServicesProvidedInTenancyDetails: 'Cleaning service',
        landlordRepairsDetails: 'Structural repairs',
        tenantRepairsDetails: 'Minor repairs',
        anyTenantsMadePropertyRepairs: 'Yes',
      });
    });

    it('should prefer form data over saved case data', () => {
      const mockReq = reqWith({
        'what-are-you-renting': {
          propertyType: 'flat',
          'propertyType.flatFloor': 'Third floor',
        },
        'indoor-features': {
          indoorFeatures: 'Central heating',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          propertyType: 'room',
          rentingRoomDetails: 'Old room description',
          rentingFlatDetails: 'First floor',
          indoorFeatures: 'Electric heating',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        propertyType: 'flat',
        rentingFlatDetails: 'Third floor',
        indoorFeatures: 'Central heating',
      });

      expect(propertyDetailsFrom(mappedData).rentingRoomDetails).toBeUndefined();
    });

    it('should map flat details when flat is selected', () => {
      const mockReq = reqWith({
        'what-are-you-renting': {
          propertyType: 'flat',
          'propertyType.flatFloor': 'Second floor',
          'propertyType.roomDescription': 'Stale room description',
          'propertyType.otherDescription': 'Stale other description',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        propertyType: 'flat',
        rentingFlatDetails: 'Second floor',
      });

      expect(propertyDetailsFrom(mappedData).rentingRoomDetails).toBeUndefined();
      expect(propertyDetailsFrom(mappedData).otherMethodRentingDetails).toBeUndefined();
    });

    it('should map other property type details when other is selected', () => {
      const mockReq = reqWith({
        'what-are-you-renting': {
          propertyType: 'other',
          'propertyType.otherDescription': 'A converted warehouse',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        propertyType: 'other',
        otherMethodRentingDetails: 'A converted warehouse',
      });

      expect(propertyDetailsFrom(mappedData).rentingRoomDetails).toBeUndefined();
      expect(propertyDetailsFrom(mappedData).rentingFlatDetails).toBeUndefined();
    });

    it('should clear property type descriptions when a different property type is selected', () => {
      const mockReq = reqWith({
        'what-are-you-renting': {
          propertyType: 'other',
          'propertyType.otherDescription': 'A converted warehouse',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          propertyType: 'room',
          rentingRoomDetails: 'Old room description',
          rentingFlatDetails: 'Old floor description',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);
      const propertyDetails = propertyDetailsFrom(mappedData);

      expect(propertyDetails.otherMethodRentingDetails).toBe('A converted warehouse');
      expect(propertyDetails.rentingRoomDetails).toBeUndefined();
      expect(propertyDetails.rentingFlatDetails).toBeUndefined();
    });

    it('should clear floor plan details when a floor plan is available', () => {
      const mockReq = reqWith({
        'floor-plan-of-property': {
          propertyFloorPlanAvailable: 'Yes',
          'propertyFloorPlanAvailable.floorPlanManualDetails': 'Stale layout description',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          propertyFloorPlanAvailable: 'No',
          floorPlanManualDetails: 'Old layout description',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);
      const propertyDetails = propertyDetailsFrom(mappedData);

      expect(propertyDetails.propertyFloorPlanAvailable).toBe('Yes');
      expect(propertyDetails.floorPlanManualDetails).toBeUndefined();
    });

    it('should map floor plan description when no floor plan is available', () => {
      const mockReq = reqWith({
        'floor-plan-of-property': {
          propertyFloorPlanAvailable: 'No',
          'propertyFloorPlanAvailable.floorPlanManualDetails': 'A kitchen, lounge and two bedrooms',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        propertyFloorPlanAvailable: 'No',
        floorPlanManualDetails: 'A kitchen, lounge and two bedrooms',
      });
    });

    it('should clear conditional property details when the answer is No', () => {
      const mockReq = reqWith({
        'does-the-tenancy-include-other-facilities': {
          otherFacilitiesAvailable: 'No',
          'otherFacilitiesAvailable.otherFacilitiesDetails': 'Stale facilities',
        },
        'do-you-share-the-property-with-landlord': {
          sharePropertyWithLandlord: 'No',
          'sharePropertyWithLandlord.sharePropertyWithLandlordDetails': 'Stale sharing details',
        },
        'furniture-provided-tenancy': {
          furnitureProvidedInTenancy: 'No',
          'furnitureProvidedInTenancy.furnitureProvidedInTenancyDetails': 'Stale furniture details',
        },
        'services-provided-tenancy': {
          additionalServicesProvidedInTenancy: 'No',
          'additionalServicesProvidedInTenancy.additionalServicesProvidedInTenancyDetails': 'Stale services details',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          otherFacilitiesAvailable: 'Yes',
          otherFacilitiesDetails: 'Old facilities',
          sharePropertyWithLandlord: 'Yes',
          sharePropertyWithLandlordDetails: 'Old sharing details',
          furnitureProvidedInTenancy: 'Yes',
          furnitureProvidedInTenancyDetails: 'Old furniture',
          additionalServicesProvidedInTenancy: 'Yes',
          additionalServicesProvidedInTenancyDetails: 'Old services',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);
      const propertyDetails = propertyDetailsFrom(mappedData);

      expect(propertyDetails.otherFacilitiesAvailable).toBe('No');
      expect(propertyDetails.otherFacilitiesDetails).toBeUndefined();

      expect(propertyDetails.sharePropertyWithLandlord).toBe('No');
      expect(propertyDetails.sharePropertyWithLandlordDetails).toBeUndefined();

      expect(propertyDetails.furnitureProvidedInTenancy).toBe('No');
      expect(propertyDetails.furnitureProvidedInTenancyDetails).toBeUndefined();

      expect(propertyDetails.additionalServicesProvidedInTenancy).toBe('No');
      expect(propertyDetails.additionalServicesProvidedInTenancyDetails).toBeUndefined();
    });

    it('should retain conditional details from saved case data when the answer is Yes', () => {
      const mockReq = reqWith({
        'does-the-tenancy-include-other-facilities': {
          propertyFloorPlanAvailable: 'Yes',
        },
        'do-you-share-the-property-with-landlord': {
          sharePropertyWithLandlord: 'Yes',
        },
        'furniture-provided-tenancy': {
          furnitureProvidedInTenancy: 'Yes',
        },
        'services-provided-tenancy': {
          additionalServicesProvidedInTenancy: 'Yes',
        },
      });

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          otherFacilitiesAvailable: 'Yes',
          otherFacilitiesDetails: 'Parking and garden',
          sharePropertyWithLandlord: 'Yes',
          sharePropertyWithLandlordDetails: 'Landlord lives upstairs',
          furnitureProvidedInTenancy: 'Yes',
          furnitureProvidedInTenancyDetails: 'Bed and wardrobe',
          additionalServicesProvidedInTenancy: 'Yes',
          additionalServicesProvidedInTenancyDetails: 'Weekly cleaning',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, ccdCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        otherFacilitiesDetails: 'Parking and garden',
        sharePropertyWithLandlordDetails: 'Landlord lives upstairs',
        furnitureProvidedInTenancyDetails: 'Bed and wardrobe',
        additionalServicesProvidedInTenancyDetails: 'Weekly cleaning',
      });
    });

    it('should map Yes and No string values for conditional property answers', () => {
      const mockReq = reqWith({
        'floor-plan-of-property': {
          propertyFloorPlanAvailable: 'No',
          'propertyFloorPlanAvailable.floorPlanManualDetails': 'Layout details',
        },
        'does-the-tenancy-include-other-facilities': {
          otherFacilitiesAvailable: 'Yes',
          'otherFacilitiesAvailable.otherFacilitiesDetails': 'Garden',
        },
        'do-you-share-the-property-with-landlord': {
          sharePropertyWithLandlord: 'Yes',
          'sharePropertyWithLandlord.sharePropertyWithLandlordDetails': 'Landlord lives here',
        },
        'furniture-provided-tenancy': {
          furnitureProvidedInTenancy: 'Yes',
          'furnitureProvidedInTenancy.furnitureProvidedInTenancyDetails': 'Furnished',
        },
        'services-provided-tenancy': {
          additionalServicesProvidedInTenancy: 'Yes',
          'additionalServicesProvidedInTenancy.additionalServicesProvidedInTenancyDetails': 'Cleaning',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        propertyFloorPlanAvailable: 'No',
        floorPlanManualDetails: 'Layout details',
        otherFacilitiesAvailable: 'Yes',
        otherFacilitiesDetails: 'Garden',
        sharePropertyWithLandlord: 'Yes',
        sharePropertyWithLandlordDetails: 'Landlord lives here',
        furnitureProvidedInTenancy: 'Yes',
        furnitureProvidedInTenancyDetails: 'Furnished',
        additionalServicesProvidedInTenancy: 'Yes',
        additionalServicesProvidedInTenancyDetails: 'Cleaning',
      });
    });

    it('should map landlord and tenant repair details', () => {
      const mockReq = reqWith({
        'what-repairs-landlord-responsibility': {
          landlordRepairsDetails: 'Structural repairs',
        },
        'what-repairs-tenant-responsibility': {
          tenantRepairsDetails: 'Replacing light bulbs',
        },
        'repairs-and-improvements': {
          anyTenantsMadePropertyRepairs: 'Yes',
        },
      });

      const mappedData = prepareApplicationDataForSave(sectionId, mockReq, {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        landlordRepairsDetails: 'Structural repairs',
        tenantRepairsDetails: 'Replacing light bulbs',
        anyTenantsMadePropertyRepairs: 'Yes',
      });
    });

    it('should fall back to saved repair details when form data is missing', () => {
      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        propertyDetails: {
          landlordRepairsDetails: 'Boiler maintenance',
          tenantRepairsDetails: 'Internal decoration',
          anyTenantsMadePropertyRepairs: 'No',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave(sectionId, reqWith({}), ccdCaseData);

      expect(propertyDetailsFrom(mappedData)).toMatchObject({
        landlordRepairsDetails: 'Boiler maintenance',
        tenantRepairsDetails: 'Internal decoration',
        anyTenantsMadePropertyRepairs: 'No',
      });
    });

    it('should return undefined values when neither form data nor saved case data is present', () => {
      const mappedData = prepareApplicationDataForSave(sectionId, reqWith({}), {} as unknown as PTCaseData);

      expect(propertyDetailsFrom(mappedData)).toEqual({
        addressLine1: undefined,
        addressLine2: undefined,
        postTown: undefined,
        county: undefined,
        postcode: undefined,
        propertyType: undefined,
        rentingRoomDetails: undefined,
        rentingFlatDetails: undefined,
        otherMethodRentingDetails: undefined,
        propertyFloorPlanAvailable: undefined,
        floorPlanManualDetails: undefined,
        indoorFeatures: undefined,
        otherFacilitiesAvailable: undefined,
        otherFacilitiesDetails: undefined,
        sharePropertyWithLandlord: undefined,
        sharePropertyWithLandlordDetails: undefined,
        furnitureProvidedInTenancy: undefined,
        furnitureProvidedInTenancyDetails: undefined,
        additionalServicesProvidedInTenancy: undefined,
        additionalServicesProvidedInTenancyDetails: undefined,
        landlordRepairsDetails: undefined,
        tenantRepairsDetails: undefined,
        anyTenantsMadePropertyRepairs: undefined,
      });
    });
  });

  describe('case scoping', () => {
    const OTHER_CASE = '9999999999999999';

    const reqFor = (caseReference: string, formData: Record<string, unknown>) =>
      ({ params: { caseReference }, session: { formData } }) as unknown as Request;

    const savedFor = (caseReference: string) =>
      ({
        caseReference: BigInt(caseReference),
        applicantContactPreferences: {
          contactByText: 'Yes',
          textUpdatesPhoneNumber: '+447777777222',
          phoneNumber: '07777777774',
        },
      }) as unknown as PTCaseData;

    it('reads only the routed case answers when the session holds several cases', () => {
      const req = reqFor(OTHER_CASE, {
        [CASE_REF]: {
          'text-updates': { textUpdates: 'Yes', 'textUpdates.textUpdatesPhoneNumber': '+447000000001' },
          'contact-by-phone': { phoneNumberForCalls: '07000000001' },
        },
        [OTHER_CASE]: { 'contact-by-phone': { phoneNumberForCalls: '07000000002' } },
      });

      expect(prepareApplicationDataForSave('contactPreferences', req, undefined)).toEqual({
        applicantContactPreferences: {
          textUpdates: undefined,
          textUpdatesPhoneNumber: undefined,
          phoneNumberForCalls: '07000000002',
        },
      });
    });

    it('ignores saved data belonging to a different case rather than writing it to this one', () => {
      const req = reqFor(OTHER_CASE, { [OTHER_CASE]: {} });

      expect(prepareApplicationDataForSave('contactPreferences', req, savedFor(CASE_REF))).toEqual({
        applicantContactPreferences: {
          textUpdates: undefined,
          textUpdatesPhoneNumber: undefined,
          phoneNumberForCalls: undefined,
        },
      });
    });

    it('uses saved data when it does belong to the routed case', () => {
      const req = reqFor(OTHER_CASE, { [OTHER_CASE]: {} });

      expect(prepareApplicationDataForSave('contactPreferences', req, savedFor(OTHER_CASE))).toEqual({
        applicantContactPreferences: {
          textUpdates: 'Yes',
          textUpdatesPhoneNumber: '+447777777222',
          phoneNumberForCalls: '07777777774',
        },
      });
    });

    it('ignores saved data that carries no case reference', () => {
      const req = reqFor(CASE_REF, { [CASE_REF]: {} });
      const noReference = { applicantContactPreferences: { phoneNumber: '07777777774' } } as unknown as PTCaseData;

      expect(prepareApplicationDataForSave('contactPreferences', req, noReference)).toEqual({
        applicantContactPreferences: {
          textUpdates: undefined,
          textUpdatesPhoneNumber: undefined,
          phoneNumberForCalls: undefined,
        },
      });
    });

    it('ignores saved data when the route has no valid case reference', () => {
      const req = { params: {}, session: { formData: {} } } as unknown as Request;

      expect(prepareApplicationDataForSave('contactPreferences', req, savedFor(CASE_REF))).toEqual({
        applicantContactPreferences: {
          textUpdates: undefined,
          textUpdatesPhoneNumber: undefined,
          phoneNumberForCalls: undefined,
        },
      });
    });

    it('does not pick up a same-named field written by an unrelated step', () => {
      const req = reqFor(CASE_REF, {
        [CASE_REF]: { 'some-other-step': { phoneNumberForCalls: '07999999999' } },
      });

      expect(prepareApplicationDataForSave('contactPreferences', req, undefined)).toEqual({
        applicantContactPreferences: {
          textUpdates: undefined,
          textUpdatesPhoneNumber: undefined,
          phoneNumberForCalls: undefined,
        },
      });
    });
  });

  describe('whoIsOnTheTenancy data mapping', () => {
    it('maps personal information form data for save', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'your-information': {
                applicantFirstName: 'John',
                applicantLastName: 'Smith',
                companyName: 'Smith Company',
                referenceNumberForCommunications: 'AB123',
              },
            },
          },
        },
      } as unknown as Request;

      expect(prepareApplicationDataForSave('whoIsOnTheTenancy', mockReq, {} as unknown as PTCaseData)).toEqual({
        applicantFirstName: 'John',
        applicantLastName: 'Smith',
        tenantDetails: {
          companyName: 'Smith Company',
          referenceNumberForCommunications: 'AB123',
        },
      });
    });

    it('falls back to saved case data when form fields are missing', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'your-information': {
                applicantFirstName: 'Amended',
              },
            },
          },
        },
      } as unknown as Request;

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        applicantFirstName: 'John',
        applicantLastName: 'Smith',
        tenantDetails: {
          companyName: 'Smith Company',
          referenceNumberForCommunications: 'AB123',
        },
      } as unknown as PTCaseData;

      expect(prepareApplicationDataForSave('whoIsOnTheTenancy', mockReq, ccdCaseData)).toEqual({
        applicantFirstName: 'Amended',
        applicantLastName: 'Smith',
        tenantDetails: {
          companyName: 'Smith Company',
          referenceNumberForCommunications: 'AB123',
        },
      });
    });
  });

  describe('landlordsNotice data mapping', () => {
    it('should map form answers', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'have-landlords-notice': {
                receivedLandlordNoticeProposingNewRent: 'No',
                'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason':
                  'I never received a notice',
              },
              'your-notice-proposing-a-new-rent': {
                noticeLegallyValid: 'No',
                'noticeLegallyValid.noticeNotLegallyValidDetails': 'The notice is invalid',
              },
              hardship: {
                rentIncreaseToCauseHardship: 'Yes',
                'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails':
                  'The increase will cause financial hardship',
              },
            },
          },
        },
      } as unknown as Request;

      const mappedData = prepareApplicationDataForSave('landlordsNotice', mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        noticeOfRentIncreaseDetails: {
          receivedLandlordNoticeProposingNewRent: 'No',
          noUploadOfNoticeProposingNewRentReason: 'I never received a notice',
          noticeLegallyValid: 'No',
          noticeNotLegallyValidDetails: 'The notice is invalid',
          rentIncreaseToCauseHardship: 'Yes',
          rentIncreaseToCauseHardshipDetails: 'The increase will cause financial hardship',
        },
      });
    });

    it('should send empty strings for conditional details that do not apply so saved text is cleared', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: {
          formData: {
            [CASE_REF]: {
              'have-landlords-notice': {
                receivedLandlordNoticeProposingNewRent: 'Yes',
                'receivedLandlordNoticeProposingNewRent.noUploadOfNoticeProposingNewRentReason': 'stale reason',
              },
              'your-notice-proposing-a-new-rent': {
                noticeLegallyValid: 'Yes',
                'noticeLegallyValid.noticeNotLegallyValidDetails': 'stale reason',
              },
              hardship: {
                rentIncreaseToCauseHardship: 'No',
                'rentIncreaseToCauseHardship.rentIncreaseToCauseHardshipDetails': 'stale reason',
              },
            },
          },
        },
      } as unknown as Request;

      const mappedData = prepareApplicationDataForSave('landlordsNotice', mockReq, {} as unknown as PTCaseData);

      expect(mappedData).toEqual({
        noticeOfRentIncreaseDetails: {
          receivedLandlordNoticeProposingNewRent: 'Yes',
          noUploadOfNoticeProposingNewRentReason: '',
          noticeLegallyValid: 'Yes',
          noticeNotLegallyValidDetails: '',
          rentIncreaseToCauseHardship: 'No',
          rentIncreaseToCauseHardshipDetails: '',
        },
      });
    });

    it('should fall back to saved case data when form data is not present', () => {
      const mockReq = {
        params: { caseReference: CASE_REF },
        session: { formData: { [CASE_REF]: {} } },
      } as unknown as Request;

      const ccdCaseData = {
        caseReference: BigInt(CASE_REF),
        noticeOfRentIncreaseDetails: {
          receivedLandlordNoticeProposingNewRent: 'No',
          noUploadOfNoticeProposingNewRentReason: 'I never received a notice',
          noticeLegallyValid: 'No',
          noticeNotLegallyValidDetails: 'The notice is invalid',
          rentIncreaseToCauseHardship: 'Yes',
          rentIncreaseToCauseHardshipDetails: 'The increase will cause financial hardship',
        },
      } as unknown as PTCaseData;

      const mappedData = prepareApplicationDataForSave('landlordsNotice', mockReq, ccdCaseData);

      expect(mappedData).toEqual({
        noticeOfRentIncreaseDetails: {
          receivedLandlordNoticeProposingNewRent: 'No',
          noUploadOfNoticeProposingNewRentReason: 'I never received a notice',
          noticeLegallyValid: 'No',
          noticeNotLegallyValidDetails: 'The notice is invalid',
          rentIncreaseToCauseHardship: 'Yes',
          rentIncreaseToCauseHardshipDetails: 'The increase will cause financial hardship',
        },
      });
    });
  });
});

describe('propertyDetails data mapping', () => {
  it('maps property details form data for save', () => {
    const mockReq = {
      params: { caseReference: CASE_REF },
      session: {
        formData: {
          [CASE_REF]: {
            'property-address': {
              addressLine1: '123 Main St',
              addressLine2: 'Apt 4B',
              postTown: 'London',
              county: 'Greater London',
              postcode: 'AB12 3CD',
            },
          },
        },
      },
    } as unknown as Request;

    expect(prepareApplicationDataForSave('propertyDetails', mockReq, {} as unknown as PTCaseData)).toEqual({
      propertyDetails: {
        addressLine1: '123 Main St',
        addressLine2: 'Apt 4B',
        postTown: 'London',
        county: 'Greater London',
        postcode: 'AB12 3CD',
      },
    });
  });

  it('falls back to saved case data when form fields are missing', () => {
    const mockReq = {
      params: { caseReference: CASE_REF },
      session: {
        formData: {
          [CASE_REF]: {
            'property-address': {
              addressLine1: '456 Elm St',
            },
          },
        },
      },
    } as unknown as Request;

    const ccdCaseData = {
      caseReference: BigInt(CASE_REF),
      propertyDetails: {
        addressLine1: '123 Main St',
        addressLine2: 'Apt 4B',
        postTown: 'London',
        county: 'Greater London',
        postcode: 'AB12 3CD',
      },
    } as unknown as PTCaseData;

    expect(prepareApplicationDataForSave('propertyDetails', mockReq, ccdCaseData)).toEqual({
      propertyDetails: {
        addressLine1: '456 Elm St',
        addressLine2: 'Apt 4B',
        postTown: 'London',
        county: 'Greater London',
        postcode: 'AB12 3CD',
      },
    });
  });
});

describe('landlordDetails data mapping', () => {
  it('maps an individual landlord without a representative', () => {
    const mockReq = {
      params: { caseReference: CASE_REF },
      session: {
        formData: {
          [CASE_REF]: {
            'landlord-individual-or-organisation': {
              landlordIndividualOrOrganisation: 'individual',
              'landlordIndividualOrOrganisation.landlordFirstName': 'John',
              'landlordIndividualOrOrganisation.landlordLastName': 'Smith',
            },
            'landlord-address': {
              landlordAddressLine1: '1 High Street',
              landlordPostTown: 'Leeds',
              landlordCountry: 'United Kingdom',
            },
            'landlord-email-address': { landlordEmailAddress: 'landlord@example.com' },
            'landlord-phone-number': { landlordPhoneNumber: '07123 456789' },
            'landlord-has-representative': { landlordHasRepresentative: 'No' },
          },
        },
      },
    } as unknown as Request;

    expect(prepareApplicationDataForSave('landlordDetails', mockReq, {} as unknown as PTCaseData)).toEqual({
      landlordDetails: {
        landlord: {
          firstName: 'John',
          lastName: 'Smith',
          organisationName: '',
          addressLine1: '1 High Street',
          postTown: 'Leeds',
          country: 'United Kingdom',
          emailAddress: 'landlord@example.com',
          phoneNumber: '07123 456789',
        },
        hasRepresentative: 'No',
      },
    });
  });

  it('maps an organisation landlord with a representative', () => {
    const mockReq = {
      params: { caseReference: CASE_REF },
      session: {
        formData: {
          [CASE_REF]: {
            'landlord-individual-or-organisation': {
              landlordIndividualOrOrganisation: 'organisation',
              'landlordIndividualOrOrganisation.landlordOrganisationName': 'Smith Properties Ltd',
            },
            'landlord-has-representative': { landlordHasRepresentative: 'Yes' },
            'landlord-representative-details': {
              representativeFirstName: 'Alex',
              representativeLastName: 'Jones',
              representativeCompanyName: 'Jones Lettings',
            },
            'landlord-representative-address': {
              representativeAddressLine1: '2 Low Road',
              representativePostTown: 'York',
            },
            'landlord-representative-email-address': { representativeEmailAddress: 'agent@example.com' },
            'landlord-representative-phone-number': { representativePhoneNumber: '01904 123456' },
          },
        },
      },
    } as unknown as Request;

    expect(prepareApplicationDataForSave('landlordDetails', mockReq, {} as unknown as PTCaseData)).toEqual({
      landlordDetails: {
        landlord: { firstName: '', lastName: '', organisationName: 'Smith Properties Ltd' },
        hasRepresentative: 'Yes',
        representative: {
          firstName: 'Alex',
          lastName: 'Jones',
          organisationName: 'Jones Lettings',
          addressLine1: '2 Low Road',
          postTown: 'York',
          emailAddress: 'agent@example.com',
          phoneNumber: '01904 123456',
        },
      },
    });
  });

  it('falls back to saved case data and drops the representative when the answer is No', () => {
    const mockReq = {
      params: { caseReference: CASE_REF },
      session: {
        formData: {
          [CASE_REF]: {
            'landlord-email-address': { landlordEmailAddress: 'amended@example.com' },
            'landlord-has-representative': { landlordHasRepresentative: 'No' },
          },
        },
      },
    } as unknown as Request;

    const ccdCaseData = {
      caseReference: BigInt(CASE_REF),
      landlordDetails: {
        landlord: { firstName: 'John', lastName: 'Smith', emailAddress: 'landlord@example.com' },
        hasRepresentative: 'Yes',
        representative: { firstName: 'Alex', lastName: 'Jones' },
      },
    } as unknown as PTCaseData;

    expect(prepareApplicationDataForSave('landlordDetails', mockReq, ccdCaseData)).toEqual({
      landlordDetails: {
        landlord: { firstName: 'John', lastName: 'Smith', organisationName: '', emailAddress: 'amended@example.com' },
        hasRepresentative: 'No',
      },
    });
  });
});
