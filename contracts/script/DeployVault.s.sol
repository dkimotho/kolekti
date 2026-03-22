// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/KolektiVault.sol";

/// @notice Deploy KolektiVault to Celo Mainnet and configure supported tokens.
///
/// Usage:
///   forge script script/DeployVault.s.sol \
///     --rpc-url https://forno.celo.org \
///     --broadcast \
///     --verify \
///     --private-key $DEPLOYER_KEY
///
/// After deployment:
///   1. Copy the logged vault address into src/lib/contracts.ts
///   2. Copy it into .env.production as NEXT_PUBLIC_KOLEKTI_VAULT_ADDRESS
///   3. Verify on Celoscan: forge verify-contract <address> KolektiVault \
///        --chain-id 42220 \
///        --constructor-args $(cast abi-encode "constructor(address,address,address)" \
///            $MENTO_BROKER $EXCHANGE_PROVIDER $CXAU)
contract DeployVault is Script {

    // ── Celo Mainnet Addresses ────────────────────────────────────────────────
    // Verify all addresses at https://docs.mento.org/mento/developers/deployments
    // and https://celoscan.io before deploying.

    /// @dev Mento v2 Broker — entry point for all swaps
    /// Verify: https://docs.mento.org/mento/developers/deployments
    address constant MENTO_BROKER = 0x777aBe1E2e04ee7BF0DFBb22aE23de74fC73Be7a;

    /// @dev BiPoolManager — the exchange provider for Mento v2 pools
    /// Verify: https://docs.mento.org/mento/developers/deployments
    address constant EXCHANGE_PROVIDER = 0x22d9db95E6Ae61c104A7B6F6C78D7993B94ec901;

    /// @dev cXAU — Mento's gold-pegged token on Celo mainnet
    /// Verify: https://docs.mento.org/mento/developers/deployments
    address constant CXAU = 0x19140B4AB8b3c23e20e3C01F4aB69Ceb5b3AC7a;

    // ── Token Addresses ───────────────────────────────────────────────────────

    /// @dev USDm — Mento's primary USD stablecoin (18 decimals)
    /// Verify: https://docs.mento.org/mento/developers/deployments
    address constant USDM = 0x37f750B7cC259A2f741AF45294f6a16572CF5cAd;

    /// @dev USDT bridged on Celo (6 decimals)
    /// Verify: https://celoscan.io/token/0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e
    address constant USDT = 0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e;

    /// @dev USDC native on Celo (6 decimals)
    /// Verify: https://celoscan.io/token/0xcebA9300f2b948710d2653dD7B07f33A8B32118C
    address constant USDC = 0xcebA9300f2b948710d2653dD7B07f33A8B32118C;

    // ── Exchange IDs ──────────────────────────────────────────────────────────
    // These are the bytes32 identifiers for each Mento trading pair.
    // Fetch them by calling BiPoolManager.getExchanges() on-chain, or from:
    // https://docs.mento.org/mento/developers/deployments
    //
    // IMPORTANT: The values below are PLACEHOLDERS.
    // Replace them with the real exchange IDs before deploying.
    bytes32 constant EXCHANGE_ID_USDM_CXAU = 0x0000000000000000000000000000000000000000000000000000000000000001;
    bytes32 constant EXCHANGE_ID_USDT_CXAU = 0x0000000000000000000000000000000000000000000000000000000000000002;
    bytes32 constant EXCHANGE_ID_USDC_CXAU = 0x0000000000000000000000000000000000000000000000000000000000000003;

    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_KEY");
        vm.startBroadcast(deployerKey);

        // 1. Deploy vault
        KolektiVault vault = new KolektiVault(
            MENTO_BROKER,
            EXCHANGE_PROVIDER,
            CXAU
        );
        console.log("KolektiVault deployed to:", address(vault));

        // 2. Configure supported stablecoins
        vault.configureToken(USDM, 18, EXCHANGE_ID_USDM_CXAU, true);
        console.log("USDm configured");

        vault.configureToken(USDT, 6, EXCHANGE_ID_USDT_CXAU, true);
        console.log("USDT configured");

        vault.configureToken(USDC, 6, EXCHANGE_ID_USDC_CXAU, true);
        console.log("USDC configured");

        vm.stopBroadcast();

        // 3. Post-deploy instructions
        console.log("----------------------------------------------------");
        console.log("NEXT STEPS:");
        console.log("1. Copy vault address into src/lib/contracts.ts");
        console.log("2. Set NEXT_PUBLIC_KOLEKTI_VAULT_ADDRESS in .env.production");
        console.log("3. Verify exchange IDs are correct before first real swap");
        console.log("----------------------------------------------------");
    }
}
