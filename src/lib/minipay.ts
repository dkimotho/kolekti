// MiniPay detection utilities

export const isMiniPay = (): boolean =>
  typeof window !== "undefined" && (window.ethereum as any)?.isMiniPay === true;

export const isInWallet = (): boolean =>
  typeof window !== "undefined" && !!window.ethereum;
