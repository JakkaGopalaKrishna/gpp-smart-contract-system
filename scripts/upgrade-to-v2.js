const { ethers, upgrades } = require("hardhat");

async function main() {
  const proxyAddress = "PROXY_ADDRESS";

  const V2 = await ethers.getContractFactory("TokenVaultV2");
  await upgrades.upgradeProxy(proxyAddress, V2);

  console.log("Upgraded to V2");
}

main();
