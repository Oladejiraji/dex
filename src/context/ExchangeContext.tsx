'use client';

import { RouteType, SocketToken } from '@/services/queries/coins/types';
import React, { createContext, ReactNode, useContext, useMemo, useState } from 'react';

interface ContextType {
  chainFrom: null | SocketToken;
  chainTo: null | SocketToken;
  activeRoute: null | RouteType;
  updateChain: (type: 'from' | 'to', chain: SocketToken) => void;
  updateActiveRoute: (route: RouteType) => void;
  reverseChain: () => void;
  restartSwap: () => void;
}

const ExchangeContext = createContext<ContextType>({
  chainFrom: null,
  chainTo: null,
  activeRoute: null,
  updateChain: () => {},
  updateActiveRoute: () => {},
  reverseChain: () => {},
  restartSwap: () => {},
});

export const useExchangeContext = () => {
  return useContext(ExchangeContext);
};

const ExchangeContexttProvider = ({ children }: { children: ReactNode }) => {
  const [chainFrom, setChainFrom] = useState<SocketToken | null>(null);
  const [chainTo, setChainTo] = useState<SocketToken | null>(null);
  const [activeRoute, setActiveRoute] = useState<RouteType | null>(null);

  const updateChain = (type: 'from' | 'to', chain: SocketToken) => {
    if (type === 'from') setChainFrom(chain);
    if (type === 'to') setChainTo(chain);
  };

  const reverseChain = () => {
    setChainFrom(chainTo);
    setChainTo(chainFrom);
  };

  const updateActiveRoute = (route: RouteType) => {
    setActiveRoute(route);
  };

  const restartSwap = () => {
    setActiveRoute(null);
  };

  const memoizedValue = useMemo(
    () => ({
      chainFrom,
      chainTo,
      updateChain,
      reverseChain,
      activeRoute,
      updateActiveRoute,
      restartSwap,
    }),
    [chainFrom, chainTo, activeRoute]
  );

  return <ExchangeContext.Provider value={memoizedValue}>{children}</ExchangeContext.Provider>;
};

export default ExchangeContexttProvider;
