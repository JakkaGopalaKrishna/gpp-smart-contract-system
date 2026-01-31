// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./TokenVaultV1.sol";

contract TokenVaultV2 is TokenVaultV1 {
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    uint256 internal yieldRate; // basis points
    bool internal depositsPaused;

    mapping(address => uint256) internal lastClaim;
    mapping(address => uint256) internal accruedYield;

    uint256[40] private __gapV2;

    function setYieldRate(uint256 _yieldRate)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        yieldRate = _yieldRate;
    }

    function getYieldRate() external view returns (uint256) {
        return yieldRate;
    }

    function getUserYield(address user) public view returns (uint256) {
        uint256 elapsed = block.timestamp - lastClaim[user];
        return
            (balances[user] * yieldRate * elapsed) /
            (365 days * 10000) +
            accruedYield[user];
    }

    function claimYield() external returns (uint256) {
        uint256 yield = getUserYield(msg.sender);

        accruedYield[msg.sender] = 0;
        lastClaim[msg.sender] = block.timestamp;

        token.transfer(msg.sender, yield);
        return yield;
    }

    function pauseDeposits() external onlyRole(PAUSER_ROLE) {
        depositsPaused = true;
    }

    function unpauseDeposits() external onlyRole(PAUSER_ROLE) {
        depositsPaused = false;
    }

    function isDepositsPaused() external view returns (bool) {
        return depositsPaused;
    }

    function getImplementationVersion() external pure returns (string memory) {
        return "V2";
    }
}
