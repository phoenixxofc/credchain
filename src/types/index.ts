export interface User {
  walletAddress: string;
  createdAt: string;
  created_at?: string;
  reputation_score?: number;
}

export interface Proof {
  id: string;
  creator_wallet?: string;
  creatorWallet: string;
  title: string;
  description: string;
  role?: string;
  startDate: string;
  start_date?: string;
  endDate: string;
  end_date?: string;
  collaborators?: string[];
  verifierWallets: string[];
  status: 'pending' | 'verified' | 'rejected';
  approvals: string[];
  rejections: string[];
  metadataURI?: string;
  metadata_uri?: string;
  tokenId?: string;
  token_id?: string;
  created_at?: string;
}
