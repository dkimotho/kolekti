// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "forge-std/interfaces/IERC20.sol";

/// @title KolektiDCA — DCA Strategy Registry & Execution Trigger
/// @notice Stores user DCA configurations and enables manual trigger execution on Celo Sepolia
/// @dev For hackathon demo: manual trigger button executes DCA rounds on demand
contract KolektiDCA {
    struct Strategy {
        address owner;
        address stablecoin; // USDm, USDT, or USDC address
        uint256 amount; // Amount per execution (in stablecoin decimals)
        uint8 goldPct; // Gold allocation %
        uint8 btcPct; // BTC allocation %
        uint8 ethPct; // ETH allocation %
        string frequency; // "daily" | "weekly" | "monthly"
        bool isActive;
        uint256 lastExecutedAt;
        uint256 createdAt;
    }

    mapping(address => Strategy) public strategies;
    address public owner;

    // Events for portfolio history feed
    event StrategyCreated(address indexed user, uint256 amount, string frequency);
    event StrategyUpdated(address indexed user, uint256 amount, string frequency);
    event StrategyDeactivated(address indexed user);
    event DCAExecuted(
        address indexed user,
        uint256 amount,
        address stablecoin,
        uint8 goldPct,
        uint8 btcPct,
        uint8 ethPct,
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
        address stablecoin,
        uint256 amount,
        uint8 goldPct,
        uint8 btcPct,
        uint8 ethPct,
        string calldata frequency
    ) external {
        require(amount > 0, "Amount must be > 0");
        require(goldPct + btcPct + ethPct == 100, "Allocations must sum to 100");

        bool isNew = strategies[msg.sender].createdAt == 0;

        strategies[msg.sender] = Strategy({
            owner: msg.sender,
            stablecoin: stablecoin,
            amount: amount,
            goldPct: goldPct,
            btcPct: btcPct,
            ethPct: ethPct,
            frequency: frequency,
            isActive: true,
            lastExecutedAt: strategies[msg.sender].lastExecutedAt,
            createdAt: isNew ? block.timestamp : strategies[msg.sender].createdAt
        });

        if (isNew) {
            emit StrategyCreated(msg.sender, amount, frequency);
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

    /// @notice Manual trigger for DCA execution (hackathon demo)
    /// @dev In production, this would be called by a keeper/scheduler
    /// @dev Transfers stablecoin to this contract as proof-of-concept
    function executeDCA() external {
        Strategy storage strat = strategies[msg.sender];
        require(strat.isActive, "No active strategy");
        require(strat.amount > 0, "Invalid amount");

        // Transfer stablecoin from user to contract
        IERC20 token = IERC20(strat.stablecoin);
        require(
            token.transferFrom(msg.sender, address(this), strat.amount),
            "Transfer failed"
        );

        strat.lastExecutedAt = block.timestamp;

        emit DCAExecuted(
            msg.sender,
            strat.amount,
            strat.stablecoin,
            strat.goldPct,
            strat.btcPct,
            strat.ethPct,
            block.timestamp
        );
    }

    /// @notice Get strategy for a user
    function getStrategy(address user) external view returns (Strategy memory) {
        return strategies[user];
    }

    /// @notice Withdraw accumulated tokens (owner only, for demo)
    function withdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner, amount);
    }
}
