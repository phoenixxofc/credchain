const hre = require("hardhat");

async function main() {
  const credChain = await hre.ethers.deployContract("CredChain");

  await credChain.waitForDeployment();

  console.log(
    `CredChain deployed to ${credChain.target}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
