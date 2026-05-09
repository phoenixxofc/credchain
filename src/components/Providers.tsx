'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';

interface Web3ContextType {
  address: string | null;
  signer: JsonRpcSigner | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  loading: boolean;
}

const Web3Context = createContext<Web3ContextType>({
  address: null,
  signer: null,
  connect: async () => {},
  disconnect: () => {},
  loading: true,
});

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider = ({ children }: { children: React.ReactNode }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [loading, setLoading] = useState(true);

  const connect = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        const signer = await provider.getSigner();
        setAddress(accounts[0]);
        setSigner(signer);

        // Register user in backend
        await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walletAddress: accounts[0] }),
        });
      } catch (error) {
        console.error("User denied account access", error);
      }
    } else {
      alert('Please install MetaMask!');
    }
  };

  const disconnect = () => {
    setAddress(null);
    setSigner(null);
  };

  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          const signer = await provider.getSigner();
          setAddress(accounts[0].address);
          setSigner(signer);
        }
      }
      setLoading(false);
    };
    checkConnection();
  }, []);

  return (
    <Web3Context.Provider value={{ address, signer, connect, disconnect, loading }}>
      {children}
    </Web3Context.Provider>
  );
};
