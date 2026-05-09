import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col gap-24 py-12">
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center py-12 md:py-24 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-blue-600/10 blur-[120px] rounded-full -z-10" />
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent leading-tight">
          Proof of work, <br />permanently verifiable.
        </h1>
        <p className="max-w-2xl text-lg md:text-xl text-gray-400 mb-10 leading-relaxed">
          CredChain transforms real-world work into portable on-chain credentials verified by collaborators and clients. Build your trust layer without centralized gatekeepers.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-xl shadow-blue-600/20"
          >
            Create Your First Proof
          </Link>
          <Link
            href="/dashboard"
            className="glass hover:bg-white/10 text-white px-8 py-3.5 rounded-xl font-bold text-lg transition-all"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-center mb-16">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Submit Proof",
              desc: "Record your work history, role, and key contributions with optional attachments.",
              color: "blue"
            },
            {
              step: "02",
              title: "On-Chain Verification",
              desc: "Your chosen verifiers sign off on your work directly via their crypto wallets.",
              color: "purple"
            },
            {
              step: "03",
              title: "Mint Credential",
              desc: "Once verified, your achievement is minted as a permanent NFT in your profile.",
              color: "green"
            }
          ].map((item, i) => (
            <div key={i} className="glass p-8 rounded-2xl relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="text-5xl font-black text-white/5 absolute -top-2 -right-2 group-hover:text-blue-500/10 transition-colors">{item.step}</div>
              <h3 className="text-xl font-bold mb-3">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Example Card */}
      <section className="max-w-4xl mx-auto w-full py-12">
        <div className="glass p-8 rounded-3xl border-blue-500/20 relative">
          <div className="absolute top-4 right-4 bg-green-500/20 text-green-400 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded border border-green-500/30">Verified</div>
          <div className="flex gap-6 items-start">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold">C</div>
            <div>
              <h3 className="text-2xl font-bold mb-1">Senior Protocol Engineer</h3>
              <p className="text-blue-400 font-medium mb-4">@ Ethereum Foundation</p>
              <div className="grid grid-cols-2 gap-8 text-sm">
                <div>
                  <div className="text-gray-500 uppercase text-[10px] font-bold mb-1">Verifier</div>
                  <div className="font-mono text-gray-300">0x71C...4e1B</div>
                </div>
                <div>
                  <div className="text-gray-500 uppercase text-[10px] font-bold mb-1">Issued</div>
                  <div className="text-gray-300">Oct 24, 2023</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="text-center mt-8 text-gray-500 text-sm">Join 2,400+ professionals building their on-chain resume.</p>
      </section>

      {/* CTA */}
      <section className="glass rounded-3xl p-12 md:p-24 text-center overflow-hidden relative">
        <div className="absolute inset-0 bg-blue-600/5 -z-10" />
        <h2 className="text-4xl font-bold mb-6">Ready to claim your work?</h2>
        <p className="text-gray-400 mb-10 max-w-xl mx-auto italic">
          "The future of resumes isn't a PDF, it's a verifiable history of impact."
        </p>
        <Link
            href="/create"
            className="bg-white text-black hover:bg-gray-200 px-10 py-4 rounded-xl font-bold text-lg transition-all inline-block"
          >
            Start for Free
          </Link>
      </section>
    </div>
  );
}
