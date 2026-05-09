'use client';

import { useWeb3 } from './Providers';
import Link from 'next/link';

export default function WalletButton() {
  const { address, connect, disconnect, loading } = useWeb3();

  if (loading) return (
    <div className="h-10 w-32 animate-pulse bg-white/10 rounded-lg" />
  );

  if (address) {
    return (
      <div className="flex items-center gap-4">
        <Link
          href={`/u/${address}`}
          className="text-xs font-mono text-gray-400 border border-white/10 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 hover:border-blue-500/30 transition-all"
        >
          {address.slice(0, 6)}...{address.slice(-4)}
        </Link>
        <button
          onClick={disconnect}
          className="text-xs text-gray-500 hover:text-red-400 transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
    >
      Connect Wallet
    </button>
  );
}
