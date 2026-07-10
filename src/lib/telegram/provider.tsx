"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
      photo_url?: string;
    };
  };
  ready: () => void;
  expand: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  MainButton: {
    text: string;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
  };
  colorScheme: "light" | "dark";
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp;
    };
  }
}

interface TelegramContextValue {
  isTelegram: boolean;
  initData: string | null;
  user: TelegramWebApp["initDataUnsafe"]["user"] | null;
}

const TelegramContext = createContext<TelegramContextValue>({
  isTelegram: false,
  initData: null,
  user: null,
});

export function TelegramProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TelegramContextValue>({
    isTelegram: false,
    initData: null,
    user: null,
  });

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.initData) return;

    tg.ready();
    tg.expand();
    tg.setHeaderColor("#020617");
    tg.setBackgroundColor("#020617");

    setState({
      isTelegram: true,
      initData: tg.initData,
      user: tg.initDataUnsafe.user ?? null,
    });
  }, []);

  return (
    <TelegramContext.Provider value={state}>{children}</TelegramContext.Provider>
  );
}

export function useTelegram() {
  return useContext(TelegramContext);
}