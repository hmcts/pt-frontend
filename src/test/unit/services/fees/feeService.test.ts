import type { Request } from 'express';

import { feeCache, getFeeAmount } from '@services/fees/feeService';
import { APPLICATION_FEE_CODE, getPtApi } from '@services/ptApi/ptApiClient';

jest.mock('@services/ptApi/ptApiClient', () => ({
  ...jest.requireActual('@services/ptApi/ptApiClient'),
  getPtApi: jest.fn(),
}));

const fee = { code: 'FEE0001', description: 'Application fee', feeAmount: 47, version: 1 };
const user = { accessToken: 'token' };
const req = { session: { user } } as unknown as Request;

describe('getFee', () => {
  const getFeeDetails = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    feeCache.flushAll();
    (getPtApi as jest.Mock).mockReturnValue({ getFeeDetails });
  });

  it('fetches the fee from pt-api using the session user', async () => {
    getFeeDetails.mockResolvedValue(fee);

    await expect(getFeeAmount(req, APPLICATION_FEE_CODE)).resolves.toEqual(fee.feeAmount);
    expect(getPtApi).toHaveBeenCalledWith(user);
    expect(getFeeDetails).toHaveBeenCalledWith(APPLICATION_FEE_CODE);
  });

  it('returns the cached fee without calling pt-api again', async () => {
    getFeeDetails.mockResolvedValue(fee);

    await getFeeAmount(req, APPLICATION_FEE_CODE);
    await expect(getFeeAmount(req, APPLICATION_FEE_CODE)).resolves.toEqual(fee.feeAmount);

    expect(getFeeDetails).toHaveBeenCalledTimes(1);
  });

  it('caches each fee code separately', async () => {
    const otherFee = { ...fee, code: 'FEE0002', feeAmount: 100 };
    getFeeDetails.mockResolvedValueOnce(fee).mockResolvedValueOnce(otherFee);

    await expect(getFeeAmount(req, APPLICATION_FEE_CODE)).resolves.toEqual(fee.feeAmount);
    await expect(getFeeAmount(req, 'OTHER_FEE')).resolves.toEqual(otherFee.feeAmount);

    expect(getFeeDetails).toHaveBeenCalledTimes(2);
  });

  it('rethrows a failed lookup and does not cache it', async () => {
    getFeeDetails.mockRejectedValueOnce(new Error('Fees Register lookup failed')).mockResolvedValueOnce(fee);

    await expect(getFeeAmount(req, APPLICATION_FEE_CODE)).rejects.toThrow('Fees Register lookup failed');
    expect(feeCache.has(APPLICATION_FEE_CODE)).toBe(false);

    await expect(getFeeAmount(req, APPLICATION_FEE_CODE)).resolves.toEqual(fee.feeAmount);
    expect(getFeeDetails).toHaveBeenCalledTimes(2);
  });

  it('fetches the fee again once the cached entry expires', async () => {
    jest.useFakeTimers();
    try {
      getFeeDetails.mockResolvedValue(fee);

      await getFeeAmount(req, APPLICATION_FEE_CODE);
      jest.setSystemTime(Date.now() + 3600 * 1000 + 1);
      await getFeeAmount(req, APPLICATION_FEE_CODE);

      expect(getFeeDetails).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });
});
