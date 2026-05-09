'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWeb3 } from '@/components/Providers';
import { ethers } from 'ethers';
import { getContract, uploadToIPFS, CONTRACT_ADDRESS } from '@/lib/contract';

export default function CreateProof() {
  const { address, signer } = useWeb3();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    role: '',
    startDate: '',
    endDate: '',
    isOngoing: false,
    collaborators: '',
    verifiers: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async () => {
    if (!address || !signer) return alert('Please connect your wallet');

    setLoading(true);

    try {
      const verifierArray = formData.verifiers.split(',').map(v => v.trim());
      if (verifierArray.length === 0 || !verifierArray[0]) {
        throw new Error('At least one verifier is required');
      }

      for (const v of verifierArray) {
        if (!ethers.isAddress(v)) {
          throw new Error(`Invalid wallet address: ${v}`);
        }
      }

      const metadata = {
        title: formData.title,
        description: formData.description,
        role: formData.role,
        startDate: formData.startDate,
        endDate: formData.isOngoing ? 'ongoing' : formData.endDate,
        creator: address,
        verifiers: verifierArray,
        timestamp: new Date().toISOString(),
      };

      const metadataURI = await uploadToIPFS(metadata);

      let tokenId = '';
      if (CONTRACT_ADDRESS) {
        const contract = getContract(signer);
        const tx = await contract.createCredential(metadataURI, verifierArray);
        const receipt = await tx.wait();
        const event = receipt.logs.map((log: any) => {
          try { return contract.interface.parseLog(log); } catch (e) { return null; }
        }).find((e: any) => e && e.name === 'CredentialCreated');
        tokenId = event?.args?.tokenId?.toString() || '';
      }

      const res = await fetch('/api/proofs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...metadata,
          creatorWallet: address,
          verifierWallets: verifierArray,
          metadataURI: metadataURI,
          tokenId: tokenId
        }),
      });

      if (res.ok) {
        router.push('/dashboard');
      } else {
        throw new Error('Failed to sync with database');
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!address) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] glass rounded-3xl p-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Identity Verification Required</h2>
        <p className="text-gray-400 mb-8 max-w-sm">Connect your wallet to record your professional achievements on-chain.</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-12">
      <div className="flex gap-2 mb-12">
        {[1, 2, 3].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${step >= i ? 'bg-blue-600' : 'bg-white/10'}`} />
        ))}
      </div>

      <div className="glass p-8 md:p-10 rounded-[2.5rem] border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-3xl -z-10" />

        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold mb-2">Basic Details</h2>
              <p className="text-sm text-gray-500 mb-8">What did you achieve?</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">Title</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 transition-colors"
                  placeholder="e.g. Lead Developer"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 transition-colors"
                  placeholder="Describe your impact..."
                />
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!formData.title || !formData.description}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-xl font-bold transition-all mt-4"
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold mb-2">Duration</h2>
              <p className="text-sm text-gray-500 mb-8">When did this take place?</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 transition-colors text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  disabled={formData.isOngoing}
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 transition-colors text-sm disabled:opacity-30"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 px-1">
              <input
                type="checkbox"
                id="isOngoing"
                name="isOngoing"
                checked={formData.isOngoing}
                onChange={handleChange}
                className="rounded border-white/10 bg-white/5"
              />
              <label htmlFor="isOngoing" className="text-xs text-gray-400">Still ongoing</label>
            </div>

            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(1)} className="flex-1 glass py-4 rounded-xl font-bold">Back</button>
              <button
                onClick={() => setStep(3)}
                disabled={!formData.startDate || (!formData.isOngoing && !formData.endDate)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-xl font-bold transition-all"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold mb-2">Trust Layer</h2>
              <p className="text-sm text-gray-500 mb-8">Who can verify this work?</p>
            </div>

            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">Verifier Wallet Address</label>
              <input
                name="verifiers"
                value={formData.verifiers}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 transition-colors font-mono text-xs"
                placeholder="0x..."
              />
              <p className="text-[10px] text-gray-600 mt-2 italic px-1">This person will receive a request to sign your credential.</p>
            </div>

            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(2)} className="flex-1 glass py-4 rounded-xl font-bold">Back</button>
              <button
                onClick={handleSubmit}
                disabled={loading || !formData.verifiers}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-xl font-bold transition-all"
              >
                {loading ? 'Finalizing...' : 'Create & Request'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
