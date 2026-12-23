import type { Request } from 'express';
import NodeCache from 'node-cache';

import { type FeeDetails, getPtApi } from '@services/ptApi/ptApiClient';

export const feeCache = new NodeCache({ stdTTL: 3600 });

export const getFeeAmount = async (req: Request, feeCode: string): Promise<number> => {
  const fee = await getFee(req, feeCode);
  return fee?.feeAmount;
};

const getFee = async (req: Request, feeCode: string): Promise<FeeDetails> => {
  const cached = feeCache.get<FeeDetails>(feeCode);
  if (cached) {
    return cached;
  }

  const ptApi = getPtApi(req.session.user);
  const fee = await ptApi.getFeeDetails(feeCode);
  feeCache.set(feeCode, fee);
  return fee;
};
