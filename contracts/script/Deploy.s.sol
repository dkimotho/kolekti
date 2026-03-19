// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/KolektiDCA.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_KEY");
        vm.startBroadcast(deployerKey);

        KolektiDCA dca = new KolektiDCA();
        console.log("KolektiDCA deployed to:", address(dca));

        vm.stopBroadcast();
    }
}
