'use client';

import { createContext, useContext, type ReactNode } from 'react';

type ConsultPendingValue = {
  isPending: boolean;
  pendingIntent: string | null;
};

const ConsultPendingContext = createContext<ConsultPendingValue>({
  isPending: false,
  pendingIntent: null,
});

export function ConsultPendingProvider({
  value,
  children,
}: {
  value: ConsultPendingValue;
  children: ReactNode;
}) {
  return <ConsultPendingContext.Provider value={value}>{children}</ConsultPendingContext.Provider>;
}

export function useConsultPending() {
  return useContext(ConsultPendingContext);
}
