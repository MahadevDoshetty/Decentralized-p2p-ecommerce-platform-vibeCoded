const hre = require("hardhat");

async function main() {
  const Escrow = await hre.ethers.getContractFactory("SimpleEscrow");
  const escrow = await Escrow.deploy();
  await escrow.waitForDeployment();

  const address = await escrow.getAddress();
  console.log("SimpleEscrow deployed to:", address);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

