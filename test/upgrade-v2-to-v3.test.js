const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("Upgrade V2 → V3", function () {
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

    const V3 = await ethers.getContractFactory("TokenVaultV3");
    vault = await upgrades.upgradeProxy(vault, V3);
  });

  it("should preserve all V2 state after upgrade", async function () {
    expect(await vault.balanceOf(user.address)).to.equal(1000);
  });

  it("should allow setting withdrawal delay", async function () {
    await vault.setWithdrawalDelay(100);
    expect(await vault.getWithdrawalDelay()).to.equal(100);
  });

  it("should handle withdrawal requests correctly", async function () {
    await vault.setWithdrawalDelay(100);
    await vault.connect(user).requestWithdrawal(500);

    const req = await vault.getWithdrawalRequest(user.address);
    expect(req[0]).to.equal(500);
  });

  it("should enforce withdrawal delay", async function () {
    await vault.setWithdrawalDelay(100);
    await vault.connect(user).requestWithdrawal(500);

    await expect(
      vault.connect(user).executeWithdrawal()
    ).to.be.reverted;
  });

  it("should allow emergency withdrawals", async function () {
    await vault.connect(user).emergencyWithdraw();
    expect(await vault.balanceOf(user.address)).to.equal(0);
  });

  it("should prevent premature withdrawal execution", async function () {
    await vault.setWithdrawalDelay(1000);
    await vault.connect(user).requestWithdrawal(500);

    await expect(
      vault.connect(user).executeWithdrawal()
    ).to.be.reverted;
  });
});
