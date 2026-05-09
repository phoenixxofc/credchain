import { ethers } from 'ethers';

export const CRED_CHAIN_ABI = [
  "function createCredential(string memory metadataURI, address[] memory verifiers) public returns (uint256)",
  "function verifyCredential(uint256 tokenId) public",
  "function getCredential(uint256 tokenId) public view returns (address creator, bool isVerified, string memory metadataURI, address[] memory allowedVerifiers, uint256 approvalCount)",
  "function getUserCredentials(address user) public view returns (uint256[] memory)",
  "event CredentialCreated(uint256 indexed tokenId, address indexed creator, string metadataURI)",
  "event CredentialVerified(uint256 indexed tokenId, address indexed verifier)"
];

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export const uploadToIPFS = async (data: any) => {
  const pinataApiKey = process.env.NEXT_PUBLIC_PINATA_API_KEY;
  const pinataSecretApiKey = process.env.NEXT_PUBLIC_PINATA_SECRET_API_KEY;

  const metadata = {
    ...data,
    application: "CredChain",
    type: "Work Credential",
    schema: "1.0.0"
  };

  if (pinataApiKey && pinataSecretApiKey) {
    try {
      const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': pinataApiKey,
          'pinata_secret_api_key': pinataSecretApiKey
        },
        body: JSON.stringify({
          pinataContent: metadata,
          pinataMetadata: {
            name: `CredChain_${data.title || "Record"}_${Date.now()}`
          }
        })
      });
      const resData = await res.json();
      if (resData.IpfsHash) {
        return `ipfs://${resData.IpfsHash}`;
      }
      throw new Error(resData.error || "Pinata upload failed");
    } catch (error) {
      console.error("Error pinning to Pinata:", error);
      throw new Error("Failed to upload to IPFS. Please check API keys.");
    }
  }

  console.warn("Pinata API keys missing, using local simulation.");
  await new Promise(resolve => setTimeout(resolve, 800));
  return `ipfs://mock-hash-${Math.random().toString(36).substring(7)}`;
};

export const getContract = (signer: ethers.Signer) => {
  return new ethers.Contract(CONTRACT_ADDRESS, CRED_CHAIN_ABI, signer);
};
