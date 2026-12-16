import { UUID } from 'node:crypto';

// pt-api event constants
export const CITIZEN_CREATE_CASE = 'citizen-create-application';
export const CITIZEN_UPDATE_CASE = 'citizen-update-application';
export const CITIZEN_SUBMIT_CASE = 'citizen-submit-application';
export const CITIZEN_DELETE_CASE = 'citizen-delete-application';
export const CITIZEN_UPLOAD_DOCUMENT = 'citizen-upload-document';
export const CITIZEN_DELETE_DOCUMENT = 'citizen-delete-document';

export const RESPONDENT_UPDATE_RESPONSE = 'respondent-update-response';
export const RESPONDENT_SUBMIT_RESPONSE = 'respondent-submit-response';
export const RESPONDENT_UPLOAD_DOCUMENT = 'respondent-upload-document';
export const RESPONDENT_DELETE_DOCUMENT = 'respondent-delete-document';

export type YesNoValue = 'Yes' | 'No' | null;
export type YesNoNotSureValue = 'YES' | 'NO' | 'NOT_SURE' | null;
export enum YesNoEnum {
  YES = 'YES',
  NO = 'NO',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}
export type FrequencyValue = 'WEEKLY' | 'MONTHLY';
export type PaymentFrequency = 'weekly' | 'fortnightly' | 'monthly' | 'yearly' | 'other';
export type RentPaymentFrequencyValue = PaymentFrequency | null;
export type CouncilTaxFrequencyValue = PaymentFrequency | 'other' | null;
export type UtilitiesPaidFrequencyValue = PaymentFrequency | 'other' | null;
export type DateValue = { day: string; month: string; year: string };
export enum LanguageUsed {
  ENGLISH = 'ENGLISH',
  WELSH = 'WELSH',
  ENGLISH_AND_WELSH = 'ENGLISH_AND_WELSH',
}

export enum CaseRole {
  CREATOR = '[CREATOR]',
  DEFENDANT = '[DEFENDANT]',
}

/** CCD SDK Document type -- flat reference with URLs. */
export interface CcdDocumentReference {
  document_url: string;
  document_binary_url: string;
  document_filename: string;
  document_hash?: string;
  category_id?: string;
  upload_timestamp?: string;
}

/** Wraps CCD Document with metadata fields (matches backend UploadedDocument). */
export interface CcdUploadedDocument {
  documentType?: string;
  document: CcdDocumentReference;
  contentType?: string;
  sizeInBytes?: number;
}

export interface CcdCollectionItem<T> {
  id?: string;
  value: T;
}

export type CaseData = CcdCaseData;

/**
 * Case data payload from CCD (START callback case_data or CcdCase.data).
 * To reflect PTCase.java in pt-api
 * */
export interface CcdCaseData {
  applicantFirstName?: string;
  applicantLastName?: string;
  email?: string;
  postcode?: string;
  applicationType?: string;
  tenancyType?: string;
  targetState?: string;
  documentIdToDelete?: string;
  ttl?: TTL;
  formattedPropertyAddress?: string;
  formattedCaseName?: string;
  vettingInfoRequested?: string;
  vettingInfoOther?: string;
  waysToPay?: WaysToPay;
  casePaymentHistoryViewer?: string;

  applicantContactPreferences?: {
    textUpdates?: string | boolean;
    textUpdatesPhoneNumber?: string;
    phoneNumberForCalls?: string;
  };

  tenantDetails?: {
    companyName?: string;
    referenceNumberForCommunications?: string;
    pcqId?: string;
  };

  hearingInspectionDetails?: {
    hearingRequested?: string | boolean;
    reasonHearingRequested?: string;
    agreeToDecisionWithoutInspection?: string | boolean;
    noDecisionWithoutInspectionReason?: string;
  };

  noticeOfRentIncreaseDetails?: {
    receivedLandlordNoticeProposingNewRent?: string | boolean;
    noUploadOfNoticeProposingNewRentReason?: string;
    landlordNoticeProposingNewRentDocument?: CcdUploadedDocument;
    noticeLegallyValid?: string | boolean;
    noticeNotLegallyValidDetails?: string;
    noticeNotLegallyValidDocuments?: CcdCollectionItem<CcdUploadedDocument>[];
    rentIncreaseToCauseHardship?: string | boolean;
    rentIncreaseToCauseHardshipDetails?: string;
    rentIncreaseHardshipDocuments?: CcdCollectionItem<CcdUploadedDocument>[];
  };

  propertyDetails?: {
    addressLine1?: string;
    addressLine2?: string;
    postTown?: string;
    county?: string;
    postcode?: string;
    country?: string;
    propertyType?: string;
    rentingFlatDetails?: string;
    rentingRoomDetails?: string;
    otherMethodRentingDetails?: string;
    propertyFloorPlanAvailable?: string | boolean;
    floorPlanManualDetails?: string;
    floorPlanDocuments?: CcdCollectionItem<CcdUploadedDocument>[];
    indoorFeatures?: string;
    otherFacilitiesAvailable?: string | boolean;
    otherFacilitiesDetails?: string;
    outsidePropertyDocuments?: CcdCollectionItem<CcdUploadedDocument>[];
    propertyRoomsDocuments?: CcdCollectionItem<CcdUploadedDocument>[];
    furnitureProvidedInTenancy?: string | boolean;
    furnitureProvidedInTenancyDetails?: string;
    additionalServicesProvidedInTenancy?: string | boolean;
    additionalServicesProvidedInTenancyDetails?: string;
    sharePropertyWithLandlord?: string | boolean;
    sharePropertyWithLandlordDetails?: string;
    landlordRepairsDetails?: string;
    tenantRepairsDetails?: string;
    anyTenantsMadePropertyRepairs?: string;
    repairsEvidenceDocuments?: CcdCollectionItem<CcdUploadedDocument>[];
  };

  rentDetails?: {
    tribunalPreviouslyDeterminedTenancyRent?: string | boolean;
    previousTribunalCaseReference?: string;
    rentPaymentFrequency?: string;
    rentCostWeekly?: number;
    rentCostFortnightly?: number;
    rentCostMonthly?: number;
    rentCostYearly?: number;
    rentIncludesCouncilTax?: string | boolean;
    councilTaxFrequency?: string;
    councilTaxCostWeekly?: number;
    councilTaxCostFortnightly?: number;
    councilTaxCostMonthly?: number;
    councilTaxCostYearly?: number;
    councilTaxFrequencyAndCostDetails?: string;
    utilitiesPaidFrequency?: string;
    utilitiesPaidCostWeekly?: number;
    utilitiesPaidCostFortnightly?: number;
    utilitiesPaidCostMonthly?: number;
    utilitiesPaidCostYearly?: number;
    utilitiesPaidFrequencyAndCostDetails?: string;
    rentInclusiveOfUtilityCharges?: string | boolean;
    currentTenancyStartDate?: string;
    currentTenancyEndDate?: string;
    currentTenancyReplaceOriginalTenancy?: string;
    originalTenancyStartDate?: string;
    additionalRentalServiceChargesVary?: string | boolean;
    varyingAdditionalRentalServiceChargesDetails?: string;
    anyOtherHouseholdManagementCharges?: string | boolean;
    otherHouseholdManagementChargesDetails?: string;
    applicantSuggestedMarketRent?: number;
    applicantSuggestedMarketRentFrequency?: string;
    applicantSuggestedMarketRentFrequencyOther?: string;
    applicantSuggestedMarketRentReasons?: string;
    suggestedMarketRentEvidence?: CcdCollectionItem<CcdUploadedDocument>[];
    additionalInfoToConsiderWhenDeterminingRent?: string | boolean;
    additionalInfoToConsiderWhenDeterminingRentDetails?: string;
  };

  landlordResponse?: {
    respondToTenantAnswersAboutTenancyDetails?: string | boolean;
    respondToTenantAnswersAboutTenancyDetailsDescription?: string;
    respondToTenantAnswersAboutPropertyDetails?: string | boolean;
    respondToTenantAnswersAboutPropertyDetailsDescription?: string;
    agreeWithRentProposedByTenant?: string | boolean;
    landlordProposedRentAmountAndReasons?: string | boolean;
    landlordAddressCorrect?: string | boolean;
    landlordAddress?: AddressDetails;
    landlordPhoneNumber?: string;
    tenancyDetailsResponseEvidence?: CcdCollectionItem<CcdUploadedDocument>[];
    propertyDetailsResponseEvidence?: CcdCollectionItem<CcdUploadedDocument>[];
    decisionWithoutHearing?: YesNoValue;
    decisionWithoutHearingReason?: string;
    agreeToDecisionWithoutInspection?: YesNoValue;
    noDecisionWithoutInspectionReason?: string;
  };

  tenancyAgreementDetails?: {
    copyOfTenancyAgreement?: string | boolean;
    noTenancyAgreementReason?: string;
    tenancyAgreementDocument?: CcdUploadedDocument;
  };

  landlordDetails?: {
    landlordPartyDetails?: PartyDetails;
    hasRepresentative?: string | boolean;
    representativeType?: string;
    lettingAgentPartyDetails?: PartyDetails;
    representativePartyDetails?: PartyDetails;
  };

  extraSupportDetails?: {
    extraSupportRequired?: YesNoValue;
    extraSupportRequiredDetails?: string;
  };
}

export interface PartyDetails {
  firstName?: string;
  lastName?: string;
  organisationName?: string;
  addressLine1?: string;
  addressLine2?: string;
  postTown?: string;
  county?: string;
  postcode?: string;
  country?: string;
  emailAddress?: string;
  phoneNumber?: string;
  dxNumber?: string;
  pcqId?: string;
}

export interface AddressDetails {
  addressLine1?: string;
  addressLine2?: string;
  postTown?: string;
  county?: string;
  postcode?: string;
  country?: string;
}

export interface TTL {
  systemTTL?: string;
  suspended?: string | boolean;
  overrideTTL?: string;
}

export type WaysToPay = { _: never };

/** Case representation used by services: id + case_data. */
export interface CcdCase {
  id: string;
  data: CcdCaseData;
}

/** Links object in CCD START callback response. */
export interface CcdStartCallbackLinks {
  self: {
    href: string;
  };
}

/** case_details envelope from CCD START callback (metadata + case_data). */
export interface CcdCaseDetails {
  id: number;
  jurisdiction: string;
  state: string;
  version: number;
  case_type_id: string;
  created_date: string;
  last_modified: string;
  last_state_modified_date: string;
  security_classification: string;
  case_data: CcdCaseData;
  data_classification?: Record<string, unknown>;
  supplementary_data?: Record<string, unknown>;
  after_submit_callback_response?: unknown;
  callback_response_status_code?: unknown;
  callback_response_status?: unknown;
  delete_draft_response_status_code?: unknown;
  delete_draft_response_status?: unknown;
}

export interface StartCallbackData {
  token: string;
  _links: CcdStartCallbackLinks;
  case_details: CcdCaseDetails;
  event_id: string;
}

/**
 * Case data payload returned from PT API get case(s) calls
 * To reflect ApplicationDto in pt-api
 * */
export interface PTCaseData extends PropertyDetails, LettingAgentDetails, HelpWithFeesDetails {
  caseReference: bigint;
  createdDate: string;
  submittedOn?: string;
  state?: string;

  applicantFirstName?: string;
  applicantLastName?: string;
  email?: string;
  postcode?: string;
  applicantIdamUserId?: UUID;
  applicationType?: string;
  tenancyType?: string;

  applicantContactPreferences?: ContactPreferences;
  tenantDetails?: TenantDetails;
  landlordDetails?: LandlordDetails;
  rentDetails?: RentDetails;
  propertyDetails?: PropertyDetails;
  tenancyAgreementDetails?: TenancyAgreementDetails;
  noticeOfRentIncreaseDetails?: NoticeOfRentIncreaseDetails;
  hearingInspectionDetails?: HearingInspectionDetails;
  extraSupportDetails?: ExtraSupportDetails;
  landlordResponse?: LandlordResponse;
}

export interface TenantDetails {
  firstName?: string;
  lastName?: string;
  companyName?: string;
  referenceNumberForCommunications?: string;
  pcqId?: UUID;
}

export interface ContactPreferences {
  contactByText?: string;
  mobilePhoneNumber?: string;
  phoneNumber?: string;
}

//Document shape returned from PT API
export interface PtCaseDocument {
  id?: number;
  url?: string;
  binaryUrl?: string;
  filename?: string;
  contentType?: string;
  size?: number;
}

export interface TenancyAgreementDetails {
  copyOfTenancyAgreement?: string;
  noTenancyAgreementReason?: string;
  tenancyAgreementDocument?: PtCaseDocument;
}

export interface LettingAgentDetails {
  lettingAgentEmailAddress?: string;
  lettingAgentPhoneNumber?: string;
}

export interface LandlordDetails {
  landlord?: Party;
  hasRepresentative?: YesNoNotSureValue;
  representative?: Party;
}

export interface Party {
  firstName?: string;
  lastName?: string;
  organisationName?: string;
  emailAddress?: string;
  phoneNumber?: string;
  pcqId?: UUID;
  addressLine1?: string;
  addressLine2?: string;
  postTown?: string;
  county?: string;
  postcode?: string;
  country?: string;
  landlordIndividualOrOrganisation?: string;
  landlordEmailAddress?: string;
  landlordAddressLine1?: string;
  landlordAddressLine2?: string;
  landlordPostTown?: string;
  landlordCounty?: string;
  landlordPostcode?: string;
  landlordCountry?: string;
  landlordPhoneNumber?: string;
  landlordHasRepresentative?: string;
  representativeFirstName?: string;
  representativeLastName?: string;
  representativeCompanyName?: string;
  representativeAddressLine1?: string;
  representativeAddressLine2?: string;
  representativePostTown?: string;
  representativeCounty?: string;
  representativePostcode?: string;
  representativeEmailAddress?: string;
  representativePhoneNumber?: string;
}

export interface NoticeOfRentIncreaseDetails {
  receivedLandlordNoticeProposingNewRent?: YesNoValue;
  noUploadOfNoticeProposingNewRentReason?: string;
  landlordNoticeProposingNewRentDocument?: PtCaseDocument;
  noticeLegallyValid?: string;
  noticeNotLegallyValidDetails?: string;
  noticeNotLegallyValidDocuments?: PtCaseDocument[];
  rentIncreaseToCauseHardship?: string;
  rentIncreaseToCauseHardshipDetails?: string;
  rentIncreaseToCauseHardshipDocuments?: PtCaseDocument[];
}

export interface PropertyDetails {
  addressLine1?: string;
  addressLine2?: string;
  postTown?: string;
  county?: string;
  postcode?: string;
  country?: string;
  propertyType?: string;
  rentingRoomDetails?: string;
  rentingFlatDetails?: string;
  otherMethodRentingDetails?: string;
  propertyFloorPlanAvailable?: YesNoValue;
  floorPlanManualDetails?: string;
  indoorFeatures?: string;
  outsidePropertyDocuments?: PtCaseDocument[];
  otherFacilitiesAvailable?: YesNoValue;
  otherFacilitiesDetails?: string;
  sharePropertyWithLandlord?: YesNoValue;
  sharePropertyWithLandlordDetails?: string;
  propertyRoomsDocuments?: PtCaseDocument[];
  furnitureProvidedInTenancy?: YesNoValue;
  furnitureProvidedInTenancyDetails?: string;
  additionalServicesProvidedInTenancy?: YesNoValue;
  additionalServicesProvidedInTenancyDetails?: string;
  landlordRepairsDetails?: string;
  tenantRepairsDetails?: string;
  anyTenantsMadePropertyRepairs?: YesNoValue;
  tenantsPropertyRepairsDetails?: string;
  floorPlanDocuments?: PtCaseDocument[];
  repairsEvidenceDocuments?: { url?: string }[];
}

/** Fields captured across the details of rent journey. */
export interface RentDetails {
  // previous tribunal determination
  tribunalPreviouslyDeterminedTenancyRent?: YesNoValue;
  previousTribunalCaseReference?: string;

  // rent payment frequency and amount
  rentPaymentFrequency?: RentPaymentFrequencyValue;
  rentCostWeekly?: string;
  rentCostFortnightly?: string;
  rentCostMonthly?: string;
  rentCostYearly?: string;

  // council tax
  rentIncludesCouncilTax?: YesNoValue;
  councilTaxFrequency?: CouncilTaxFrequencyValue;
  councilTaxCostWeekly?: string;
  councilTaxCostFortnightly?: string;
  councilTaxCostMonthly?: string;
  councilTaxCostYearly?: string;
  councilTaxFrequencyAndCostDetails?: string;

  // utilities
  rentInclusiveOfUtilityCharges?: YesNoValue;
  utilitiesPaidFrequency?: UtilitiesPaidFrequencyValue;
  utilitiesCostWeekly?: string;
  utilitiesCostFortnightly?: string;
  utilitiesCostMonthly?: string;
  utilitiesCostYearly?: string;
  utilitiesPaidFrequencyAndCostDetails?: string;

  // tenancy dates
  currentTenancyStartDate?: string;
  currentTenancyEndDate?: string;
  currentTenancyReplaceOriginalTenancy?: YesNoNotSureValue;
  originalTenancyStartDate?: string;

  // other charges
  anyOtherHouseholdManagementCharges?: YesNoValue;
  otherHouseholdManagementChargesDetails?: string;
  additionalRentalServiceChargesVary?: YesNoValue;
  varyingAdditionalRentalServiceChargesDetails?: string;

  // market rent
  applicantSuggestedMarketRent?: number;
  applicantSuggestedMarketRentFrequency?: RentPaymentFrequencyValue;
  applicantSuggestedMarketRentFrequencyOther?: string;
  applicantSuggestedMarketRentReasons?: string;
  suggestedMarketRentEvidence?: PtCaseDocument[];
  additionalPropertyInfoToConsiderWhenDetermining?: YesNoValue;
  additionalPropertyInfoToConsiderWhenDeterminingDetails?: string;
}

export interface HearingInspectionDetails {
  agreeToDecisionWithoutInspection?: string;
  noDecisionWithoutInspectionReason?: string;
  hearingRequested?: string;
  reasonHearingRequested?: string;
}

export interface ExtraSupportDetails {
  extraSupportRequired?: YesNoValue;
  extraSupportRequiredDetails?: string;
}

export interface HelpWithFeesDetails {
  appliedForHelpWithFees?: YesNoValue;
  referenceNumber?: string;
}

export interface LandlordResponse {
  propertyAddress?: LandlordResponsePropertyAddress;
  servedNoticeProposingNewRent?: YesNoValue;
  landlordPhoneNumber?: string;
  respondToTenantAnswersAboutTenancyDetails?: string;
  respondToTenantAnswersAboutTenancyDetailsDescription?: string;
  respondToTenantAnswersAboutPropertyDetails?: string;
  respondToTenantAnswersAboutPropertyDetailsDescription?: string;
  agreeWithRentProposedByTenant?: YesNoValue;
  landlordProposedRentAmountAndReasons?: string;
  tenancyDetailsResponseEvidence?: PtCaseDocument[];
  propertyDetailsResponseEvidence?: PtCaseDocument[];
  decisionWithoutHearing?: YesNoValue;
  decisionWithoutHearingReason?: string;
  agreeToDecisionWithoutInspection?: YesNoValue;
  noDecisionWithoutInspectionReason?: string;
}

export interface LandlordResponsePropertyAddress {
  tenantProvidedCorrectAddress?: YesNoValue;
  addressLine1?: string;
  addressLine2?: string;
  postTown?: string;
  county?: string;
  postcode?: string;
}
