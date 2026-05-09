const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredChain", function () {
  let CredChain;
  let credChain;
  let owner;
  let addr1;
  let addr2;
  let verifier1;

  beforeEach(async function () {
    [owner, addr1, addr2, verifier1] = await ethers.getSigners();
    CredChain = await ethers.getContractFactory("CredChain");
    credChain = await CredChain.deploy();
  });

  it("Should create a credential", async function () {
    const metadataURI = "ipfs://QmTest";
    const verifiers = [verifier1.address];

    await expect(credChain.connect(addr1).createCredential(metadataURI, verifiers))
      .to.emit(credChain, "CredentialCreated");

    const cred = await credChain.getCredential(0);
    expect(cred.creator).to.equal(addr1.address);
    expect(cred.isVerified).to.equal(false);
    expect(cred.metadataURI).to.equal(metadataURI);
  });

  it("Should allow a verifier to verify and mint", async function () {
    const metadataURI = "ipfs://QmTest";
    const verifiers = [verifier1.address];

    await credChain.connect(addr1).createCredential(metadataURI, verifiers);

    await expect(credChain.connect(verifier1).verifyCredential(0))
      .to.emit(credChain, "CredentialVerified")
      .withArgs(0, verifier1.address);

    const cred = await credChain.getCredential(0);
    expect(cred.isVerified).to.equal(true);
    expect(cred.approvalCount).to.equal(1);

    expect(await credChain.ownerOf(0)).to.equal(addr1.address);
    expect(await credChain.tokenURI(0)).to.equal(metadataURI);
  });

  it("Should fail if unauthorized verifier tries to verify", async function () {
    const metadataURI = "ipfs://QmTest";
    const verifiers = [verifier1.address];

    await credChain.connect(addr1).createCredential(metadataURI, verifiers);

    await expect(credChain.connect(addr2).verifyCredential(0))
      .to.be.revertedWith("Not an authorized verifier");
  });

  it("Should track user credentials", async function () {
    await credChain.connect(addr1).createCredential("uri1", [verifier1.address]);
    await credChain.connect(addr1).createCredential("uri2", [verifier1.address]);

    const credentials = await credChain.getUserCredentials(addr1.address);
    expect(credentials.length).to.equal(2);
    expect(credentials[0]).to.equal(0);
    expect(credentials[1]).to.equal(1);
  });
});
