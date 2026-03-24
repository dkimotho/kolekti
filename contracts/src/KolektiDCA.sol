// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "forge-std/interfaces/IERC20.sol";

/// @title KolektiDCA — Four-Asset DCA Strategy Registry
/// @notice Stores user DCA configurations with four-asset allocation support.
///         Emits events that the Kolekti frontend reads to build portfolio history.
/// @dev On-chain registry only — actual swaps happen via KolektiVault (Gold),
///      Squid widget routes (BTC/ETH), and Kiln/Aave (USD savings).
contract KolektiDCA {
    struct Strategy {
        address owner;
        address inputToken;   // USDm, USDT, or USDC address
        uint256 amount;       // Amount per execution (in token decimals)
        uint8   goldPct;      // Gold (XAUt0) allocation %
        uint8   btcPct;       // Bitcoin allocation %
        uint8   ethPct;       // Ethereum allocation %
        uint8   usdPct;       // USD Savings (Kiln/Aave) allocation % — added v2
        string  frequency;    // "daily" | "weekly" | "monthly"
        bool    isActive;
        uint256 lastExecutedAt;
        uint256 createdAt;
    }

    mapping(address => Strategy) public strategies;
    address public owner;

    event StrategyCreated(
        address indexed user,
        uint256 amount,
        uint8 goldPct,
        uint8 btcPct,
        uint8 ethPct,
        uint8 usdPct,
        string frequency
    );
    event StrategyUpdated(address indexed user, uint256 amount, string frequency);
    event StrategyDeactivated(address indexed user);
    event DCAExecuted(
        address indexed user,
        uint256 amount,
        address inputToken,
        uint8   goldPct,
        uint8   btcPct,
        uint8   ethPct,
        uint8   usdPct,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Create or update a DCA strategy
    function setStrategy(
        address inputToken,
        uint256 amount,
        uint8   goldPct,
        uint8   btcPct,
        uint8   ethPct,
        uint8   usdPct,
        string calldata frequency
    ) external {
        require(amount > 0, "Amount must be > 0");
        require(
            uint16(goldPct) + uint16(btcPct) + uint16(ethPct) + uint16(usdPct) == 100,
            "Allocations must sum to 100"
        );

        bool isNew = strategies[msg.sender].createdAt == 0;

        strategies[msg.sender] = Strategy({
            owner:          msg.sender,
            inputToken:     inputToken,
            amount:         amount,
            goldPct:        goldPct,
            btcPct:         btcPct,
            ethPct:         ethPct,
            usdPct:         usdPct,
            frequency:      frequency,
            isActive:       true,
            lastExecutedAt: strategies[msg.sender].lastExecutedAt,
            createdAt:      isNew ? block.timestamp : strategies[msg.sender].createdAt
        });

        if (isNew) {
            emit StrategyCreated(msg.sender, amount, goldPct, btcPct, ethPct, usdPct, frequency);
        } else {
            emit StrategyUpdated(msg.sender, amount, frequency);
        }
    }

    /// @notice Deactivate a strategy
    function deactivateStrategy() external {
        require(strategies[msg.sender].isActive, "No active strategy");
        strategies[msg.sender].isActive = false;
        emit StrategyDeactivated(msg.sender);
    }

    /// @notice Record that a DCA round was executed (called after all swaps complete)
    /// @dev    Transfers inputToken to this contract as on-chain record.
    ///         The actual swaps happen off-chain via Squid/Kiln/KolektiVault.
    function recordExecution() external {
        Strategy storage strat = strategies[msg.sender];
        require(strat.isActive, "No active strategy");
        require(strat.amount > 0, "Invalid amount");

        IERC20 token = IERC20(strat.inputToken);
        require(
            token.transferFrom(msg.sender, address(this), strat.amount),
            "Transfer failed"
        );

        strat.lastExecutedAt = block.timestamp;

        emit DCAExecuted(
            msg.sender,
            strat.amount,
            strat.inputToken,
            strat.goldPct,
            strat.btcPct,
            strat.ethPct,
            strat.usdPct,
            block.timestamp
        );
    }

    /// @notice Get strategy for a user
    function getStrategy(address user) external view returns (Strategy memory) {
        return strategies[user];
    }

    /// @notice Withdraw accumulated tokens — owner only
    function withdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner, amount);
    }
}
