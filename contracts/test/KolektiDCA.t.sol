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
    MockERC20  public token;
    address    public user = address(0x1);

    function setUp() public {
        dca   = new KolektiDCA();
        token = new MockERC20();
        token.mint(user, 10_000 ether);
    }

    // ── Four-asset strategy tests ──────────────────────────────────────────

    function test_setStrategy_fourAssets() public {
        vm.prank(user);
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 20, "weekly");

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertEq(strat.goldPct, 40);
        assertEq(strat.btcPct,  20);
        assertEq(strat.ethPct,  20);
        assertEq(strat.usdPct,  20);
        assertEq(uint16(strat.goldPct) + strat.btcPct + strat.ethPct + strat.usdPct, 100);
        assertTrue(strat.isActive);
    }

    function test_setStrategy_goldOnly() public {
        vm.prank(user);
        dca.setStrategy(address(token), 100 ether, 100, 0, 0, 0, "daily");

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertEq(strat.goldPct, 100);
        assertEq(strat.usdPct,  0);
    }

    function test_setStrategy_usdOnly() public {
        vm.prank(user);
        dca.setStrategy(address(token), 50 ether, 0, 0, 0, 100, "monthly");

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertEq(strat.usdPct, 100);
        assertEq(strat.goldPct, 0);
    }

    function test_setStrategy_threeAsset() public {
        // Gold + BTC + USD, no ETH
        vm.prank(user);
        dca.setStrategy(address(token), 100 ether, 50, 25, 0, 25, "weekly");

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertEq(strat.ethPct, 0);
        assertEq(strat.usdPct, 25);
    }

    function test_revert_allocationsMustSum100() public {
        vm.prank(user);
        vm.expectRevert("Allocations must sum to 100");
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 15, "weekly"); // 95 ≠ 100
    }

    function test_revert_allocationOverflow() public {
        vm.prank(user);
        vm.expectRevert("Allocations must sum to 100");
        dca.setStrategy(address(token), 100 ether, 40, 30, 30, 20, "weekly"); // 120 ≠ 100
    }

    function test_recordExecution() public {
        vm.startPrank(user);
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 20, "weekly");
        token.approve(address(dca), 100 ether);
        dca.recordExecution();
        vm.stopPrank();

        assertEq(token.balanceOf(address(dca)), 100 ether);
    }

    function test_deactivateStrategy() public {
        vm.startPrank(user);
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 20, "weekly");
        dca.deactivateStrategy();
        vm.stopPrank();

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertFalse(strat.isActive);
    }

    function test_revert_deactivateWithNoStrategy() public {
        vm.prank(user);
        vm.expectRevert("No active strategy");
        dca.deactivateStrategy();
    }

    function test_updateStrategy() public {
        vm.startPrank(user);
        // First set
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 20, "weekly");
        uint256 originalCreatedAt = dca.getStrategy(user).createdAt;

        // Update — createdAt must not change
        dca.setStrategy(address(token), 200 ether, 25, 25, 25, 25, "monthly");
        vm.stopPrank();

        KolektiDCA.Strategy memory strat = dca.getStrategy(user);
        assertEq(strat.amount,   200 ether);
        assertEq(strat.goldPct,  25);
        assertEq(strat.createdAt, originalCreatedAt);
    }

    function test_onlyOwner_withdraw() public {
        token.mint(address(dca), 50 ether);

        vm.prank(user);
        vm.expectRevert("Not owner");
        dca.withdraw(address(token), 50 ether);

        // Owner can withdraw
        uint256 before = token.balanceOf(address(this));
        dca.withdraw(address(token), 50 ether);
        assertEq(token.balanceOf(address(this)), before + 50 ether);
    }

    function test_emitsStrategyCreated() public {
        vm.prank(user);
        vm.expectEmit(true, false, false, true);
        emit KolektiDCA.StrategyCreated(user, 100 ether, 40, 20, 20, 20, "weekly");
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 20, "weekly");
    }

    function test_emitsDCAExecuted() public {
        vm.startPrank(user);
        dca.setStrategy(address(token), 100 ether, 40, 20, 20, 20, "weekly");
        token.approve(address(dca), 100 ether);
        vm.expectEmit(true, false, false, false);
        emit KolektiDCA.DCAExecuted(user, 100 ether, address(token), 40, 20, 20, 20, 0);
        dca.recordExecution();
        vm.stopPrank();
    }
}
