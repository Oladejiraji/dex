import { useQuery } from '@tanstack/react-query';

import api from '../../api';
import keys from './keys';
import { CoinData } from './types';
import { appendDecimal } from '@/utils/helpers';
import { fetchChains, fetchQuote, fetchTokenBalance, fetchTokens } from '@/services/socket';

export const useCoinsRead = () => {
  const hash = [keys.read];
  const { data, isPending, error, isSuccess } = useQuery<CoinData[]>({
    queryKey: hash,
    queryFn: async () =>
      await api.get({
        url: '/coins/markets?vs_currency=usd',
        auth: true,
      }),
  });
  return {
    data,
    isPending,
    isSuccess,
    error,
  };
};

export const useRatesRead = () => {
  const hash = [keys.read];
  const { data, isPending, error } = useQuery<CoinData[]>({
    queryKey: hash,
    queryFn: async () =>
      await api.get({
        url: '/exchange_rates?vs_currency=usd',
        auth: true,
      }),
  });
  return {
    data,
    isPending,
    error,
  };
};

export const useSocketChainRead = () => {
  const { data, isPending, error } = useQuery({
    queryKey: ['socket read'],
    queryFn: fetchChains,
  });
  return {
    data,
    isPending,
    error,
  };
};

export const useSocketTokensRead = (chainId: number) => {
  const { data, isPending, error, isSuccess } = useQuery({
    queryKey: ['socket tokens read', chainId],
    queryFn: () => fetchTokens(chainId),
  });
  return {
    data,
    isPending,
    isSuccess,
    error,
  };
};

export const useSocketQuoteRead = (
  chainId: string,
  isModalOpen: boolean,
  fromAddress?: string,
  toAddress?: string,
  amount?: string,
  decimal?: number,
  userAddress?: string,
  recipient?: string,
  sort: string = 'output',
  slippage: number = 0.5
) => {
  const hash = [
    'socket quote read',
    amount,
    userAddress,
    decimal,
    toAddress,
    fromAddress,
    recipient,
    chainId,
    sort,
    slippage,
  ];
  const { data, isPending, error, isSuccess, refetch, isFetching, isLoading } = useQuery({
    queryKey: hash,
    queryFn: () =>
      fetchQuote({
        chainId,
        fromAddress: fromAddress!,
        toAddress: toAddress!,
        amount: appendDecimal(amount, decimal),
        userAddress: userAddress!,
        recipient,
        slippage,
        sort,
      }),
    enabled:
      !!fromAddress && !!toAddress && !!amount && !!userAddress && !!decimal && !!sort && !isModalOpen && !!slippage,
  });
  return {
    data,
    isPending,
    isSuccess,
    error,
    refetch,
    isFetching,
    isLoading,
  };
};

export const useTokenBalanceRead = (chainId: string, userAddress?: string, tokenAddress?: string) => {
  const { data, isPending, error, isSuccess, refetch } = useQuery({
    queryKey: ['socket token balance read', userAddress, tokenAddress, chainId],
    queryFn: () => fetchTokenBalance(chainId, userAddress!, tokenAddress!),
    enabled: !!userAddress && !!tokenAddress,
  });
  return {
    data: data ?? undefined,
    isPending,
    isSuccess,
    error,
    refetch,
  };
};
