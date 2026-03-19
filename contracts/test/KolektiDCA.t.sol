// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/KolektiDCA.sol";

contract MockERC20 is IERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    string public name = "Mock USD";
    string public symbol = "MUSD";
    uint8 public decimals = 18;
    uint256 public totalSupply;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
        totalSupply += amount;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract KolektiDCATest is Test {
    KolektiDCA public dca;
    MockERC20 public token;
    address public user = address(0x1);

    function setUp() public {
        dca = new KolektiDCA();
        token = new MockERC20();
        token.mint(user, 10000 ether);
    }

    function test_setStrategy() public {
        vm.prank(user);
        dca.setStrategy(address(token), 100 ether, 50, 30, 20, "weekly");

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertEq(strat.amount, 100 ether);
        assertEq(strat.goldPct, 50);
        assertEq(strat.btcPct, 30);
        assertEq(strat.ethPct, 20);
        assertTrue(strat.isActive);
    }

    function test_executeDCA() public {
        vm.startPrank(user);
        dca.setStrategy(address(token), 100 ether, 50, 30, 20, "weekly");
        token.approve(address(dca), 100 ether);
        dca.executeDCA();
        vm.stopPrank();

        assertEq(token.balanceOf(address(dca)), 100 ether);
    }

    function test_revert_invalidAllocations() public {
        vm.prank(user);
        vm.expectRevert("Allocations must sum to 100");
        dca.setStrategy(address(token), 100 ether, 50, 30, 30, "weekly");
    }

    function test_deactivateStrategy() public {
        vm.startPrank(user);
        dca.setStrategy(address(token), 100 ether, 50, 30, 20, "weekly");
        dca.deactivateStrategy();
        vm.stopPrank();

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertFalse(strat.isActive);
    }
}
