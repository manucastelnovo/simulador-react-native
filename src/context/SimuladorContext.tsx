import React, { createContext, useContext, ReactNode } from 'react';

const SimuladorContext = createContext({});

export function SimuladorProvider({ children }: { children: ReactNode }) {
  return <SimuladorContext.Provider value={{}}>{children}</SimuladorContext.Provider>;
}

export function useSimulador() {
  return useContext(SimuladorContext);
}
