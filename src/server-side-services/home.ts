import { fetchChains } from '@/services/socket';

export const fetchSocketNetworks = async () => {
  return { result: await fetchChains() };
};
