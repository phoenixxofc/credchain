'use client';

import Link from 'next/link';
import WalletButton from './WalletButton';
import { useWeb3 } from './Providers';

export default function Navbar() {
  const { address } = useWeb3();

  return (
    <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              CredChain
            </Link>
            {address && (
              <div className="hidden sm:flex gap-6">
                <Link href="/dashboard" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                  Dashboard
                </Link>
                <Link href="/create" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                  Create
                </Link>
                <Link href={`/u/${address}`} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                  Profile
                </Link>
              </div>
            )}
          </div>
          <div>
            <WalletButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
