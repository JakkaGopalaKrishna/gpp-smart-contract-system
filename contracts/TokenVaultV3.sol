// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./TokenVaultV2.sol";

contract TokenVaultV3 is TokenVaultV2 {
    uint256 internal withdrawalDelay;

    struct WithdrawalRequest {
        uint256 amount;
        uint256 requestTime;
    }

    mapping(address => WithdrawalRequest) internal requests;

    uint256[35] private __gapV3;

    function setWithdrawalDelay(uint256 _delaySeconds)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        withdrawalDelay = _delaySeconds;
    }

    function getWithdrawalDelay() external view returns (uint256) {
        return withdrawalDelay;
    }

    function requestWithdrawal(uint256 amount) external {
        require(balances[msg.sender] >= amount, "Insufficient balance");

        requests[msg.sender] = WithdrawalRequest(
            amount,
            block.timestamp
        );
    }

    function executeWithdrawal() external returns (uint256) {
        WithdrawalRequest memory r = requests[msg.sender];

        require(r.amount > 0, "No request");
        require(
            block.timestamp >= r.requestTime + withdrawalDelay,
            "Delay not passed"
        );

        balances[msg.sender] -= r.amount;
        _totalDeposits -= r.amount;

        delete requests[msg.sender];
        token.transfer(msg.sender, r.amount);

        return r.amount;
    }

    function emergencyWithdraw() external returns (uint256) {
        uint256 bal = balances[msg.sender];

        balances[msg.sender] = 0;
        _totalDeposits -= bal;

        delete requests[msg.sender];
        token.transfer(msg.sender, bal);

        return bal;
    }

    function getWithdrawalRequest(address user)
        external
        view
        returns (uint256 amount, uint256 requestTime)
    {
        WithdrawalRequest memory r = requests[user];
        return (r.amount, r.requestTime);
    }

    function getImplementationVersion() external pure returns (string memory) {
        return "V3";
    }
}
