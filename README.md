# TokenVault – Production-Grade UUPS Upgradeable Smart Contract System

## Overview
TokenVault is a production-grade, upgradeable smart contract system built using the **UUPS (Universal Upgradeable Proxy Standard)** pattern.
The system demonstrates a full upgrade lifecycle from **V1 → V2 → V3**, preserving state, enforcing role-based access control, and maintaining storage layout integrity across upgrades.

## Architecture
ERC1967 Proxy → TokenVaultV1 → TokenVaultV2 → TokenVaultV3

## Security
- Initializer protection
- Role-based upgrades
- Storage gap management
- Emergency withdrawal

## Testing
Includes unit, upgrade, and security tests as required.

## Run
npm install
npx hardhat test
