import { createContext, useContext } from 'react';
import type { DashboardApi } from './types';

export const DashboardContext = createContext<DashboardApi | null>(null);
export const useDashboard = () => {
  const v = useContext(DashboardContext);
  if (!v) throw new Error('useDashboard must be used inside <DashboardContext.Provider>');
  return v;
};
