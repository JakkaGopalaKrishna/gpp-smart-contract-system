const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("TokenVaultV1", function () {
  let token, vault, owner, user;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("MockERC20");
    token = await Token.deploy();
    await token.mint(user.address, ethers.parseEther("1000"));

    const Vault = await ethers.getContractFactory("TokenVaultV1");
    vault = await upgrades.deployProxy(
      Vault,
      [await token.getAddress(), owner.address, 500],
      { kind: "uups" }
    );
  });

  it("should initialize with correct parameters", async function () {
    expect(await vault.getDepositFee()).to.equal(500);
  });

  it("should allow deposits and update balances", async function () {
    await token.connect(user).approve(vault, 1000);
    await vault.connect(user).deposit(1000);
    expect(await vault.balanceOf(user.address)).to.equal(950);
  });

  it("should deduct deposit fee correctly", async function () {
    await token.connect(user).approve(vault, 1000);
    await vault.connect(user).deposit(1000);
    expect(await vault.totalDeposits()).to.equal(950);
  });

  it("should allow withdrawals and update balances", async function () {
    await token.connect(user).approve(vault, 1000);
    await vault.connect(user).deposit(1000);
    await vault.connect(user).withdraw(500);
    expect(await vault.balanceOf(user.address)).to.equal(450);
  });

  it("should prevent withdrawal of more than balance", async function () {
    await expect(
      vault.connect(user).withdraw(1)
    ).to.be.reverted;
  });

  it("should prevent reinitialization", async function () {
    await expect(
      vault.initialize(token, owner.address, 100)
    ).to.be.reverted;
  });
});
