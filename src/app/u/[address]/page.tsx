'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Proof, User } from '@/types';

export default function ProfilePage() {
  const params = useParams();
  const address = params.address as string;
  const [user, setUser] = useState<User | null>(null);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const [userRes, proofsRes] = await Promise.all([
          fetch(`/api/users?address=${address}`),
          fetch(`/api/proofs?creator=${address}`)
        ]);

        const userData = await userRes.json();
        const proofsData = await proofsRes.json();

        setUser(userData);
        setProofs(proofsData);
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };

    if (address) {
      fetchProfile();
    }
  }, [address]);

  const calculateReputation = () => {
    let score = 0;
    const uniqueVerifiers = new Set<string>();

    proofs.forEach(p => {
      if (p.status === 'verified') {
        score += 10;
        // In the new schema, approvals is mapped from verifiers join
        if (p.approvals) p.approvals.forEach((v: string) => uniqueVerifiers.add(v.toLowerCase()));
      } else if (p.status === 'rejected') {
        score -= 5;
      }
    });

    score += uniqueVerifiers.size * 2;
    return Math.max(0, score);
  };

  if (loading) return (
    <div className="flex justify-center items-center h-[60vh]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
  );

  if (!user && !loading) return (
    <div className="text-center py-20 glass rounded-3xl">
      <h2 className="text-2xl font-bold mb-2">Profile not found</h2>
      <p className="text-gray-400">This wallet hasn't registered with CredChain yet.</p>
    </div>
  );

  const reputationScore = calculateReputation();
  const verifiedCount = proofs.filter(p => p.status === 'verified').length;
  const totalCount = proofs.length;
  const ratio = totalCount > 0 ? (verifiedCount / totalCount) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="glass p-8 md:p-12 rounded-[2rem] border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full -z-10" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-3xl font-black shadow-2xl shadow-blue-500/20">
              {address.slice(2, 4).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold font-mono mb-2">
                {address.slice(0, 6)}...{address.slice(-4)}
              </h1>
              <div className="flex gap-4 items-center">
                <span className="text-sm text-gray-500">Joined {new Date(user?.createdAt || user?.created_at || '').toLocaleDateString()}</span>
                <span className="w-1 h-1 bg-gray-700 rounded-full" />
                <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">Public Identity</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex-1 glass px-6 py-4 rounded-2xl text-center min-w-[120px]">
              <div className="text-2xl font-black text-blue-400">{reputationScore}</div>
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Reputation Score</div>
            </div>
            <div className="flex-1 glass px-6 py-4 rounded-2xl text-center min-w-[120px]">
              <div className="text-2xl font-black text-green-400">{verifiedCount}</div>
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Verified Items</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar Stats */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Verification Health</h3>
            <div className="w-full bg-white/5 h-2 rounded-full mb-2 overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full" style={{ width: `${ratio}%` }} />
            </div>
            <p className="text-xs text-gray-500">{Math.round(ratio)}% of credentials verified</p>
          </div>

          <div className="glass p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Badges</h3>
            <div className="flex flex-wrap gap-2">
              {reputationScore >= 50 && <span className="bg-amber-500/10 text-amber-500 text-[10px] font-bold px-2 py-1 rounded border border-amber-500/20">Top Tier</span>}
              {verifiedCount >= 5 && <span className="bg-blue-500/10 text-blue-500 text-[10px] font-bold px-2 py-1 rounded border border-blue-500/20">High Impact</span>}
              <span className="bg-emerald-500/10 text-emerald-500 text-[10px] font-bold px-2 py-1 rounded border border-emerald-500/20">Early Adopter</span>
            </div>
          </div>
        </div>

        {/* Main Timeline */}
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-3">
            Credential Timeline
            <span className="text-xs bg-white/5 px-2 py-1 rounded-full text-gray-500 font-normal">{proofs.length} total</span>
          </h2>

          {proofs.length === 0 ? (
            <div className="glass p-12 text-center rounded-2xl italic text-gray-500">No work history recorded yet.</div>
          ) : (
            <div className="relative border-l-2 border-white/5 ml-4 pl-8 space-y-12">
              {proofs.map((proof, i) => (
                <div key={proof.id} className="relative group">
                  <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full bg-background border-2 border-white/10 group-hover:border-blue-500 transition-colors" />
                  <div className="glass p-6 rounded-2xl card-hover relative">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold group-hover:text-blue-400 transition-colors">{proof.title}</h3>
                        <p className="text-gray-400 font-medium text-sm">{proof.role} @ {proof.description.split(' ').slice(0, 3).join(' ')}...</p>
                        <p className="text-xs text-gray-500 mt-1">{proof.start_date || proof.startDate} — {proof.end_date || proof.endDate}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase tracking-widest ${
                        proof.status === 'verified' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        proof.status === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      }`}>
                        {proof.status}
                      </span>
                    </div>

                    <p className="text-sm text-gray-400 leading-relaxed line-clamp-3 mb-6">
                      {proof.description}
                    </p>

                    {proof.status === 'verified' && (
                      <div className="flex items-center gap-3 pt-6 border-t border-white/5">
                         <div className="text-[10px] text-gray-600 font-bold uppercase">Verifiers</div>
                         <div className="flex -space-x-2">
                           {(proof.approvals || []).map((v, idx) => (
                             <div key={idx} className="w-6 h-6 rounded-full bg-gray-800 border-2 border-background flex items-center justify-center text-[8px] font-mono text-gray-400" title={v}>
                               {v.slice(2, 4).toUpperCase()}
                             </div>
                           ))}
                         </div>
                         {proof.token_id && (
                           <div className="ml-auto text-[10px] font-mono text-blue-500 border border-blue-500/30 px-2 py-1 rounded bg-blue-500/5">
                             NFT #{proof.token_id}
                           </div>
                         )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
