export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: any;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi: any;
  last_updated: string;
}

export interface SocketToken {
  chainId: number;
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  logoURI: string;
}

export type AssetType = SocketToken;

export interface RouteType {
  routeId: string;
  /** Unix timestamp in seconds */
  expiresAt: number;
  fromAmount: string;
  toAmount: string;
  totalGasFeesInUsd: number;
  inputValueInUsd: number;
  outputValueInUsd: number;
  txData: {
    chainId: number;
    to: string;
    data: string;
    value: string;
  };
  userTxs: Array<{
    protocol: {
      name: string;
      displayName: string;
      icon: string;
    };
    swapSlippage: number;
    fromAsset: AssetType;
    toAsset: AssetType;
    minAmountOut: string;
    gasFees: {
      feesInUsd: number;
    };
  }>;
}

export interface QuoteResponseResult {
  routes: RouteType[];
  /** Undefined when there are no routes */
  toAsset?: AssetType;
}

export interface TokenBalance extends SocketToken {
  balance: string;
}

export interface ChainType {
  chainId: number;
  name: string;
  isL1: boolean;
  sendingEnabled: boolean;
  icon: string;
  receivingEnabled: boolean;
  currency: {
    address: string;
    icon: string;
    name: string;
    symbol: string;
    decimals: number;
    minNativeCurrencyForGas: string;
  };
  explorers: Array<string>;
}

export interface TransactionHistory {
  route: RouteType;
  chain?: ChainType;
  hash: `0x${string}`;
  timestamp: Date;
}
