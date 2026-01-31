const { ethers, upgrades } = require("hardhat");

async function main() {
  const proxyAddress = "PROXY_ADDRESS";

  const V3 = await ethers.getContractFactory("TokenVaultV3");
  await upgrades.upgradeProxy(proxyAddress, V3);

  console.log("Upgraded to V3");
}

main();
