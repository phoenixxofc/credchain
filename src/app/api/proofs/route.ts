import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const creator = searchParams.get('creator');
  const verifier = searchParams.get('verifier');

  let query = supabase.from('proofs').select(`
    *,
    verifiers (*)
  `);

  if (creator) {
    query = query.eq('creator_wallet', creator.toLowerCase());
  }

  if (verifier) {
    // This is a bit tricky with Supabase/PostgREST for arrays in a join,
    // but we can query the verifiers table directly if needed or use a filter
    const { data: verifierProofs, error: vError } = await supabase
      .from('verifiers')
      .select('proof_id')
      .eq('verifier_wallet', verifier.toLowerCase());

    if (vError) return NextResponse.json({ error: vError.message }, { status: 500 });

    const proofIds = verifierProofs.map(v => v.proof_id);
    query = query.in('id', proofIds);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Transform to match frontend expectations
  const transformed = data.map((p: any) => ({
    ...p,
    verifierWallets: p.verifiers.map((v: any) => v.verifier_wallet),
    approvals: p.verifiers.filter((v: any) => v.decision === 'approve').map((v: any) => v.verifier_wallet),
    rejections: p.verifiers.filter((v: any) => v.decision === 'reject').map((v: any) => v.verifier_wallet),
  }));

  return NextResponse.json(transformed);
}

export async function POST(request: Request) {
  const body = await request.json();
  const {
    title, description, role, startDate, endDate,
    creatorWallet, verifierWallets, metadataURI, tokenId
  } = body;

  // 1. Insert proof
  const { data: proof, error: pError } = await supabase
    .from('proofs')
    .insert({
      title,
      description,
      role,
      start_date: startDate,
      end_date: endDate,
      creator_wallet: creatorWallet.toLowerCase(),
      metadata_uri: metadataURI,
      token_id: tokenId,
      status: 'pending'
    })
    .select()
    .single();

  if (pError) return NextResponse.json({ error: pError.message }, { status: 500 });

  // 2. Insert verifiers
  const verifierInserts = verifierWallets.map((vw: string) => ({
    proof_id: proof.id,
    verifier_wallet: vw.toLowerCase(),
    decision: 'pending'
  }));

  const { error: vError } = await supabase.from('verifiers').insert(verifierInserts);

  if (vError) return NextResponse.json({ error: vError.message }, { status: 500 });

  return NextResponse.json(proof);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const { id, action, verifierWallet, tokenId } = body;

  if (action === 'approve' || action === 'reject') {
    const decision = action === 'approve' ? 'approve' : 'reject';

    // 1. Update verifier decision
    const { error: vError } = await supabase
      .from('verifiers')
      .update({ decision, decided_at: new Date().toISOString() })
      .eq('proof_id', id)
      .eq('verifier_wallet', verifierWallet.toLowerCase());

    if (vError) return NextResponse.json({ error: vError.message }, { status: 500 });

    // 2. Check if proof should be updated to verified/rejected
    if (action === 'approve') {
      const { error: pError } = await supabase
        .from('proofs')
        .update({ status: 'verified', token_id: tokenId })
        .eq('id', id);
      if (pError) return NextResponse.json({ error: pError.message }, { status: 500 });
    } else {
      const { error: pError } = await supabase
        .from('proofs')
        .update({ status: 'rejected' })
        .eq('id', id);
      if (pError) return NextResponse.json({ error: pError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true });
}
