const { ethers, upgrades } = require("hardhat");

async function main() {
  const [admin] = await ethers.getSigners();

  const Token = await ethers.getContractFactory("MockERC20");
  const token = await Token.deploy();
  await token.waitForDeployment();

  const Vault = await ethers.getContractFactory("TokenVaultV1");
  const proxy = await upgrades.deployProxy(
    Vault,
    [await token.getAddress(), admin.address, 500],
    { kind: "uups" }
  );

  await proxy.waitForDeployment();
  console.log("Proxy:", await proxy.getAddress());
}

main();
