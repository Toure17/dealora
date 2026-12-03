'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type Ctx = { loggedIn: boolean; cartCount: number; setCartCount: (n: number) => void; toast: (m: string) => void };
const AppCtx = createContext<Ctx>({ loggedIn: false, cartCount: 0, setCartCount: () => {}, toast: () => {} });
export const useApp = () => useContext(AppCtx);

export function AppProvider({ loggedIn, cartCount: initial, children }: { loggedIn: boolean; cartCount: number; children: ReactNode }) {
  const [cartCount, setCartCount] = useState(initial);
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setCartCount(initial), [initial]);
  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 2800);
  }, []);
  return (
    <AppCtx.Provider value={{ loggedIn, cartCount, setCartCount, toast }}>
      {children}
      <div className={`toast${msg ? ' show' : ''}`} role="status">{msg}</div>
    </AppCtx.Provider>
  );
}
