import api from './api';
import { buildUrl } from './helper';
import { ChainType, QuoteResponseResult, RouteType, SocketToken, TokenBalance } from './queries/coins/types';

/**
 * Client for the Socket V3 API. Responses are mapped to the shapes the UI uses.
 * The public host needs no API key but has shared rate limits.
 * Docs: https://docs.socket.tech/integrate/migration-guide-v2
 */
export const SOCKET_API_URL = 'https://public-backend.socket.tech/v3/swap';

interface SocketResponse<T> {
  success: boolean;
  statusCode: number;
  message: string | null;
  result: T;
}

type V3Chain = Omit<ChainType, 'isL1'> & { dexes: string[] };

type V3Token = SocketToken & { balance?: string };

interface V3Route {
  quoteId: string;
  expiresAt: number;
  estimatedTime: number;
  slippage: number;
  output: { token: SocketToken; amount: string; minAmountOut: string; valueInUsd: number };
  routeDetails: {
    dexDetails: { protocol: RouteType['userTxs'][number]['protocol'] } | null;
  };
  txData: { kind: string; object: RouteType['txData'] } | null;
  gasFee: { feeInUsd: number } | null;
}

export interface V3Quote {
  originChainId: number;
  destinationChainId: number;
  input: { token: SocketToken; amount: string; valueInUsd: number };
  routes: V3Route[];
}

const get = async <T>(path: string, queries: Parameters<typeof buildUrl>[1] = []): Promise<T> => {
  const response: SocketResponse<T> = await api.get({ url: buildUrl(`${SOCKET_API_URL}${path}`, queries) });
  return response.result;
};

export const fetchChains = async (): Promise<ChainType[]> => {
  const chains = await get<V3Chain[]>('/supported-chains');
  return (
    chains
      // This app only does same-chain swaps, which need at least one DEX on the chain
      .filter((chain) => chain.sendingEnabled && chain.receivingEnabled && chain.dexes.length > 0)
      // V3 no longer returns isL1
      .map((chain) => ({ ...chain, isL1: chain.chainId === 1 }))
  );
};

export const fetchTokens = async (chainId: number): Promise<SocketToken[]> => {
  const tokens = await get<Record<string, V3Token[]>>('/tokens/list', [{ key: 'chainIds', value: chainId }]);
  return tokens[chainId] ?? [];
};

export const fetchTokenBalance = async (
  chainId: string,
  userAddress: string,
  tokenAddress: string
): Promise<TokenBalance | null> => {
  const { tokens } = await get<{ tokens: Record<string, V3Token[]> }>('/tokens/search', [
    { key: 'q', value: tokenAddress },
    { key: 'userAddress', value: userAddress },
  ]);
  const token = tokens[chainId]?.find((item) => item.address.toLowerCase() === tokenAddress.toLowerCase());
  if (!token) return null;
  return { ...token, balance: token.balance ?? '0' };
};

interface QuoteParams {
  chainId: string;
  fromAddress: string;
  toAddress: string;
  /** Amount in base units */
  amount: string;
  userAddress: string;
  recipient?: string;
  slippage: number;
  sort: string;
}

export const mapQuote = (quote: V3Quote, sort: string): QuoteResponseResult => {
  const { input } = quote;

  // V3 has no sort param, so routes are ordered here
  const sortedRoutes = [...quote.routes].sort((a, b) => {
    const byOutput = BigInt(b.output.amount) - BigInt(a.output.amount);
    const outputOrder = byOutput > BigInt(0) ? 1 : byOutput < BigInt(0) ? -1 : 0;
    return sort === 'time' ? a.estimatedTime - b.estimatedTime || outputOrder : outputOrder;
  });

  const routes = sortedRoutes.flatMap((route): RouteType[] => {
    const protocol = route.routeDetails.dexDetails?.protocol;
    if (!protocol || route.txData?.kind !== 'evm_tx') return [];
    const feesInUsd = route.gasFee?.feeInUsd ?? 0;
    return [
      {
        routeId: route.quoteId,
        expiresAt: route.expiresAt,
        fromAmount: input.amount,
        toAmount: route.output.amount,
        totalGasFeesInUsd: feesInUsd,
        inputValueInUsd: input.valueInUsd,
        outputValueInUsd: route.output.valueInUsd,
        txData: route.txData.object,
        userTxs: [
          {
            protocol,
            swapSlippage: route.slippage,
            fromAsset: input.token,
            toAsset: route.output.token,
            minAmountOut: route.output.minAmountOut,
            gasFees: { feesInUsd },
          },
        ],
      },
    ];
  });

  return { routes, toAsset: routes[0]?.userTxs[0].toAsset };
};

export const fetchQuote = async (params: QuoteParams): Promise<QuoteResponseResult> => {
  const quote = await get<V3Quote>('/quote', [
    { key: 'userOps', value: 'tx' },
    { key: 'originChainId', value: params.chainId },
    { key: 'destinationChainId', value: params.chainId },
    { key: 'inputToken', value: params.fromAddress },
    { key: 'outputToken', value: params.toAddress },
    { key: 'inputAmount', value: params.amount },
    { key: 'userAddress', value: params.userAddress },
    { key: 'receiverAddress', value: params.recipient || params.userAddress },
    { key: 'slippage', value: params.slippage },
  ]);
  return mapQuote(quote, params.sort);
};
