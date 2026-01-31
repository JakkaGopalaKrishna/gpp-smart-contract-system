const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("Upgrade V1 → V2", function () {
  let token, vault, owner, user;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("MockERC20");
    token = await Token.deploy();
    await token.mint(user.address, 1000);

    const V1 = await ethers.getContractFactory("TokenVaultV1");
    vault = await upgrades.deployProxy(
      V1,
      [await token.getAddress(), owner.address, 0],
      { kind: "uups" }
    );

    await token.connect(user).approve(vault, 1000);
    await vault.connect(user).deposit(1000);

    const V2 = await ethers.getContractFactory("TokenVaultV2");
    vault = await upgrades.upgradeProxy(vault, V2);
  });

  it("should preserve user balances after upgrade", async function () {
    expect(await vault.balanceOf(user.address)).to.equal(1000);
  });

  it("should preserve total deposits after upgrade", async function () {
    expect(await vault.totalDeposits()).to.equal(1000);
  });

  it("should maintain admin access control after upgrade", async function () {
    await vault.setYieldRate(500);
    expect(await vault.getYieldRate()).to.equal(500);
  });

  it("should allow setting yield rate in V2", async function () {
    await vault.setYieldRate(1000);
    expect(await vault.getYieldRate()).to.equal(1000);
  });

  it("should calculate yield correctly", async function () {
    await vault.setYieldRate(1000);

    await ethers.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]);
    await ethers.provider.send("evm_mine");

    const yieldAmount = await vault.getUserYield(user.address);
    expect(yieldAmount).to.be.gt(0);
  });

  it("should prevent non-admin from setting yield rate", async function () {
    await expect(
      vault.connect(user).setYieldRate(100)
    ).to.be.reverted;
  });

  it("should allow pausing deposits in V2", async function () {
    await vault.grantRole(
      ethers.keccak256(ethers.toUtf8Bytes("PAUSER_ROLE")),
      owner.address
    );
    await vault.pauseDeposits();
    expect(await vault.isDepositsPaused()).to.equal(true);
  });
});
