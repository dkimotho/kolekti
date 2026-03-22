// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IMentoBroker {
    function swapIn(
        address exchangeProvider,
        bytes32 exchangeId,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 amountOutMin
    ) external returns (uint256 amountOut);
}

/// @title KolektiVault
/// @notice Single-transaction DCA: receive stablecoin, deduct $0.05 fee, swap remainder → cXAU via Mento
contract KolektiVault is Ownable, ReentrancyGuard {

    // ── Constants ─────────────────────────────────────────────────────────────
    /// @dev $0.05 expressed in 18-decimal units (same scale as 1 ether = $1)
    uint256 public constant FEE_USD = 0.05 ether;

    /// @dev Fee destination — hardcoded constant, not changeable after deployment
    address public constant FEE_WALLET = 0xC1b88B0d9E73B625234884D1274743Bf047b3301;

    // ── Mento ─────────────────────────────────────────────────────────────────
    IMentoBroker public mentoBroker;
    address public exchangeProvider;

    // ── Token registry ────────────────────────────────────────────────────────
    struct TokenConfig {
        bool supported;
        uint8 decimals;
        bytes32 exchangeId; // Mento exchange ID for tokenIn → cXAU
    }
    mapping(address => TokenConfig) public tokens;

    // ── Output token ──────────────────────────────────────────────────────────
    address public cXAU;

    // ── Events ────────────────────────────────────────────────────────────────
    event DCAExecuted(
        address indexed user,
        address indexed tokenIn,
        uint256 amountIn,
        uint256 fee,
        uint256 amountSwapped,
        uint256 cXAUReceived,
        uint256 timestamp
    );
    event FeeCollected(address indexed token, uint256 amount);
    event TokenConfigured(address indexed token, bool supported, bytes32 exchangeId);

    // ── Constructor ───────────────────────────────────────────────────────────
    constructor(
        address _mentoBroker,
        address _exchangeProvider,
        address _cXAU
    ) Ownable(msg.sender) {
        mentoBroker = IMentoBroker(_mentoBroker);
        exchangeProvider = _exchangeProvider;
        cXAU = _cXAU;
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    function configureToken(
        address token,
        uint8 decimals,
        bytes32 exchangeId,
        bool supported
    ) external onlyOwner {
        tokens[token] = TokenConfig(supported, decimals, exchangeId);
        emit TokenConfigured(token, supported, exchangeId);
    }

    function setMentoBroker(address _broker) external onlyOwner {
        mentoBroker = IMentoBroker(_broker);
    }

    function setExchangeProvider(address _provider) external onlyOwner {
        exchangeProvider = _provider;
    }

    // ── Core ──────────────────────────────────────────────────────────────────

    /// @notice Execute one DCA round.
    /// @dev Caller must have approved this contract for `amountIn` of `tokenIn` before calling.
    /// @param tokenIn    Stablecoin address (USDm, USDT, or USDC — must be configured)
    /// @param amountIn   Total amount including the $0.05 fee (in tokenIn decimals)
    /// @param amountOutMin  Minimum cXAU to receive — slippage protection
    /// @param sendToUser If true, cXAU is forwarded to msg.sender; otherwise held in vault
    function executeDCA(
        address tokenIn,
        uint256 amountIn,
        uint256 amountOutMin,
        bool sendToUser
    ) external nonReentrant returns (uint256 amountOut) {
        TokenConfig memory cfg = tokens[tokenIn];
        require(cfg.supported, "Token not supported");
        require(amountIn > 0, "Amount must be > 0");

        // 1. Pull tokens from caller
        IERC20(tokenIn).transferFrom(msg.sender, address(this), amountIn);

        // 2. Calculate fee — normalise FEE_USD (18-dec) to token's decimal scale
        uint256 feeAmount;
        if (cfg.decimals == 18) {
            feeAmount = FEE_USD;
        } else {
            // e.g. 6-decimal USDT/USDC: $0.05 = 50_000 (0.05 × 10^6)
            feeAmount = FEE_USD / (10 ** (18 - cfg.decimals));
        }
        require(amountIn > feeAmount, "Amount too small to cover fee");

        // 3. Send fee to fee wallet
        IERC20(tokenIn).transfer(FEE_WALLET, feeAmount);
        emit FeeCollected(tokenIn, feeAmount);

        // 4. Approve Mento broker for exact swap amount
        uint256 amountToSwap = amountIn - feeAmount;
        IERC20(tokenIn).approve(address(mentoBroker), amountToSwap);

        // 5. Swap via Mento
        amountOut = mentoBroker.swapIn(
            exchangeProvider,
            cfg.exchangeId,
            tokenIn,
            cXAU,
            amountToSwap,
            amountOutMin
        );

        // 6. Forward cXAU to user
        if (sendToUser) {
            IERC20(cXAU).transfer(msg.sender, amountOut);
        }

        emit DCAExecuted(
            msg.sender,
            tokenIn,
            amountIn,
            feeAmount,
            amountToSwap,
            amountOut,
            block.timestamp
        );
    }

    /// @notice Emergency rescue for stuck tokens — owner only, cannot be called mid-execution
    function rescueTokens(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner(), amount);
    }
}
