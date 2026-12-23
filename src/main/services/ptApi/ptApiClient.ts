import axios, { AxiosInstance } from 'axios';
import config from 'config';

import { requireServiceAuthToken } from '../../auth/service/get-service-auth-token';
import { UserDetails } from '../../auth/user/oidc';
import { PTCaseData } from '../ccd/ccdCase.interface';

import { Logger } from '@modules/logger';

const logger = Logger.getLogger('pt-api-client');

export interface ApplicationFeeResponse {
  serviceRequestReference: string;
  amount: number;
  status: string;
}

export interface CreateCardPaymentRequest {
  language: string;
  returnUrl: string;
}

export interface CreateCardPaymentResponse {
  paymentReference: string;
  status: string;
  nextUrl: string;
}

export interface CardPaymentStatusResponse {
  status: string;
}

export const APPLICATION_FEE_CODE = 'APPLICATION_FEE';
export interface FeeDetails {
  code: string;
  description: string;
  feeAmount: number;
  version: number;
}

export class PtApiClient {
  constructor(private readonly client: AxiosInstance) {}

  async getAllCasesByApplicantUser(): Promise<PTCaseData[]> {
    try {
      const response = await this.client.get<PTCaseData[]>('/applications');
      return response.data;
    } catch (err) {
      logger.error('Failed to list applications for user', err);
      throw err;
    }
  }

  async getAllCasesByRespondentUser(): Promise<PTCaseData[]> {
    try {
      const response = await this.client.get<PTCaseData[]>('/respondent/applications');
      return response.data;
    } catch (err) {
      logger.error('Failed to list applications for landlord respondent user', err);
      throw err;
    }
  }

  async getCaseByCaseReference(caseReference: string): Promise<PTCaseData> {
    try {
      const response = await this.client.get<PTCaseData>(`/applications/${caseReference}`);
      return response.data;
    } catch (err) {
      logger.error('Failed to get application by case reference', err, { caseReference });
      throw err;
    }
  }

  async linkPartyToCase(caseReference: string, accessCode: string): Promise<void> {
    try {
      await this.client.post<void>(`/cases/${caseReference}/validate-access-code`, { accessCode });
    } catch (err) {
      logger.error(`Could not link respondent to case ${caseReference}`, err);
      throw err;
    }
  }

  async createCardPayment(
    serviceRequestReference: string,
    request: CreateCardPaymentRequest
  ): Promise<CreateCardPaymentResponse> {
    try {
      const response = await this.client.post<CreateCardPaymentResponse>(
        `/payment/service-request/${encodeURIComponent(serviceRequestReference)}/card-payment`,
        request
      );
      return response.data;
    } catch (err) {
      logger.error('Failed to create card payment', err, { serviceRequestReference });
      throw err;
    }
  }

  async getCardPaymentStatus(paymentReference: string): Promise<CardPaymentStatusResponse> {
    try {
      const response = await this.client.get<CardPaymentStatusResponse>(
        `/payment/card-payment/${encodeURIComponent(paymentReference)}/status`
      );
      return response.data;
    } catch (err) {
      logger.error('Failed to get card payment status', err, { paymentReference });
      throw err;
    }
  }

  async getFeeDetails(feeCode: string): Promise<FeeDetails> {
    try {
      const response = await this.client.get<FeeDetails>(`/fees/${feeCode}`);
      return response.data;
    } catch (err) {
      logger.error('Failed to get fee details', err, { feeCode });
      throw err;
    }
  }

  async requestApplicationFee(caseReference: string): Promise<ApplicationFeeResponse> {
    try {
      const response = await this.client.post<ApplicationFeeResponse>(
        `/fees/${encodeURIComponent(caseReference)}/application-fee`
      );
      return response.data;
    } catch (err) {
      logger.error('Failed to request application fee', err, { caseReference });
      throw err;
    }
  }
}

export const getPtApi = (userDetails: UserDetails): PtApiClient => {
  return new PtApiClient(
    axios.create({
      baseURL: config.get('api.url'),
      timeout: config.get<number>('http.timeoutMs'),
      headers: {
        Authorization: 'Bearer ' + userDetails.accessToken,
        ServiceAuthorization: `Bearer ${requireServiceAuthToken()}`,
        Accept: '*/*',
        'Content-Type': 'application/json',
      },
    })
  );
};
