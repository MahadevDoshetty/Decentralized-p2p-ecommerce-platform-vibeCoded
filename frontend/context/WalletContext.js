import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { connectWallet, hasMetaMask } from "../lib/eth";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasWallet, setHasWallet] = useState(false);

  useEffect(() => {
    setHasWallet(hasMetaMask());
  }, []);

  const onConnect = useCallback(async () => {
    const { address } = await connectWallet();
    setAccount(address);
  }, []);

  const setLoadingGlobal = useCallback((v) => setLoading(v), []);

  return (
    <WalletContext.Provider
      value={{
        account,
        setAccount,
        loading,
        setLoading: setLoadingGlobal,
        onConnect,
        hasWallet
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
