// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Script.sol";
import { HonkVerifier } from "../src/Verifier.sol";
import { ZKVerifier } from "../src/ZKVerifier.sol";

/// @notice Deploys HonkVerifier first, then ZKVerifier wired to it.
/// @dev Run with:
///   forge script script/Deploy.s.sol --broadcast --rpc-url $RPC_URL --private-key $PRIVATE_KEY
contract DeployScript is Script {
    function run() external {
        vm.startBroadcast();

        // 1. Deploy the Noir-generated Honk verifier
        HonkVerifier honkVerifier = new HonkVerifier();
        console2.log("HonkVerifier deployed at:", address(honkVerifier));

        // 2. Deploy ZKVerifier, passing the Honk verifier address
        ZKVerifier zkVerifier = new ZKVerifier(address(honkVerifier));
        console2.log("ZKVerifier deployed at:  ", address(zkVerifier));

        vm.stopBroadcast();
    }
}
