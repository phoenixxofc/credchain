'use client';

import { useEffect, useState } from 'react';
import { useWeb3 } from '@/components/Providers';
import { Proof } from '@/types';
import Link from 'next/link';
import { getContract, CONTRACT_ADDRESS } from '@/lib/contract';

export default function Dashboard() {
  const { address, signer } = useWeb3();
  const [myProofs, setMyProofs] = useState<Proof[]>([]);
  const [pendingVerifications, setPendingVerifications] = useState<Proof[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchData = async () => {
    if (!address) return;
    setLoading(true);
    try {
      const [myRes, pendingRes] = await Promise.all([
        fetch(`/api/proofs?creator=${address}`),
        fetch(`/api/proofs?verifier=${address}`)
      ]);

      const myData = await myRes.json();
      const pendingData = await pendingRes.json();

      setMyProofs(myData);
      setPendingVerifications(pendingData.filter((p: Proof) =>
        p.status === 'pending' &&
        !p.approvals.includes(address.toLowerCase()) &&
        !p.rejections.includes(address.toLowerCase())
      ));
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [address]);

  const handleVerify = async (proof: Proof) => {
    if (!signer || !address) return;
    setProcessing(proof.id);
    try {
      const tokenId = proof.token_id || proof.tokenId;

      if (tokenId && CONTRACT_ADDRESS) {
        const contract = getContract(signer);
        const tx = await contract.verifyCredential(tokenId);
        await tx.wait();
      }

      const res = await fetch('/api/proofs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: proof.id,
          action: 'approve',
          verifierWallet: address.toLowerCase(),
          tokenId: tokenId
        }),
      });

      if (res.ok) {
        fetchData();
      }
    } catch (error: any) {
      console.error("Verification failed", error);
      alert(error.message || "Verification failed");
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (proof: Proof) => {
    if (!address) return;
    setProcessing(proof.id);
    try {
      const res = await fetch('/api/proofs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: proof.id,
          action: 'reject',
          verifierWallet: address.toLowerCase()
        }),
      });

      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Rejection failed", error);
    } finally {
      setProcessing(null);
    }
  };

  if (!address) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] glass rounded-3xl">
        <h2 className="text-2xl font-bold mb-4">Connect your wallet to access dashboard</h2>
        <p className="text-gray-400 mb-8">Manage your proofs and verify your colleagues.</p>
      </div>
    );
  }

  const verifiedCount = myProofs.filter(p => p.status === 'verified').length;
  const pendingCount = myProofs.filter(p => p.status === 'pending').length;

  return (
    <div className="space-y-12">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl border-blue-500/10">
          <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Total Credentials</div>
          <div className="text-3xl font-black">{myProofs.length}</div>
        </div>
        <div className="glass p-6 rounded-2xl border-green-500/10">
          <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Verified</div>
          <div className="text-3xl font-black text-green-400">{verifiedCount}</div>
        </div>
        <div className="glass p-6 rounded-2xl border-yellow-500/10">
          <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Pending Action</div>
          <div className="text-3xl font-black text-yellow-400">{pendingVerifications.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: My Proofs */}
        <section className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Your Proofs</h2>
            <Link href="/create" className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold transition-all">
              + New Proof
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-28 glass animate-pulse rounded-2xl" />)}
            </div>
          ) : myProofs.length === 0 ? (
            <div className="glass p-12 text-center rounded-2xl border-dashed">
              <p className="text-gray-500 mb-6">No proofs created yet.</p>
              <Link href="/create" className="text-blue-500 font-bold hover:underline">Create your first record &rarr;</Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {myProofs.map(proof => (
                <div key={proof.id} className="glass p-6 rounded-2xl card-hover flex justify-between items-center group">
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-blue-400 transition-colors">{proof.title}</h3>
                    <p className="text-gray-500 text-xs mt-1">{proof.role} • {proof.start_date || proof.startDate} to {proof.end_date || proof.endDate}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase tracking-widest ${
                        proof.status === 'verified' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        proof.status === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      }`}>
                        {proof.status}
                      </span>
                      <span className="text-[10px] text-gray-600 font-medium">
                        {proof.approvals?.length || 0} / {proof.verifierWallets?.length || 0} Approvals
                      </span>
                    </div>
                  </div>
                  {proof.status === 'verified' && (
                    <div className="text-blue-500/50 font-mono text-xs font-bold">
                      #{ (proof.token_id || proof.tokenId)?.slice(-4) || '...' }
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Pending Verifications */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold">Verification Requests</h2>
          {loading ? (
            <div className="h-40 glass animate-pulse rounded-2xl" />
          ) : pendingVerifications.length === 0 ? (
            <div className="glass p-8 text-center rounded-2xl">
              <p className="text-xs text-gray-500 italic">No pending requests at this time.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pendingVerifications.map(proof => (
                <div key={proof.id} className="glass p-5 rounded-2xl border-yellow-500/20 bg-yellow-500/[0.02]">
                  <div className="mb-4">
                    <h3 className="font-bold text-sm mb-1">{proof.title}</h3>
                    <p className="text-[10px] text-gray-500">From: {proof.creator_wallet?.slice(0,6)}...{proof.creator_wallet?.slice(-4)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(proof)}
                      disabled={!!processing}
                      className="flex-1 px-3 py-2 border border-white/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleVerify(proof)}
                      disabled={!!processing}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                    >
                      {processing === proof.id ? '...' : 'Approve'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
