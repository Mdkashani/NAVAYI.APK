# NAVAYI — Crypto Payment State Machine

## States
- `pending`: quote/order created; funds not yet submitted.
- `submitted`: customer supplied a full transaction hash; no payment proof is implied.
- `verifying`: backend is querying the selected chain/indexer.
- `verified`: on-chain evidence matches all required payment conditions.
- `confirmed`: order has been finalized and the entitlement transaction has completed.
- `review_required`: provider ambiguity, partial payment, unsupported token details or a delayed transaction requires controlled review.
- `rejected`: definitive mismatch, failed transaction, wrong destination/network/token, or invalid/reused hash.
- `expired`: quote window ended without an eligible transfer; a submitted hash must still be examined for its on-chain timestamp before final rejection.

## Verification invariants
1. All chain lookups happen server-side.
2. TXID/hash is unique across orders and is validated for the expected chain's syntax.
3. Verify successful execution, exact destination, correct chain, native asset or token contract, exact amount, and sufficient finality.
4. Compare the on-chain block/ledger timestamp with the quote window, not merely the time the customer submitted the hash.
5. Never infer payment from a screenshot, a client flag, or a user-provided amount.
6. Do not activate subscription entitlements until a server-side transaction has atomically finalized both the order and subscription.
7. Repeated webhook/poll results must be idempotent.
8. Handle reorgs, dropped transactions, pending confirmations, partial/overpayment and provider outages explicitly.

## Chain adapter matrix
| Asset | Network | Adapter requirements |
|---|---|---|
| BTC | Bitcoin | Transaction output destination/value, confirmation count and block time |
| SOL | Solana | Signature status/finality, parsed transfer destination/mint/amount and slot time |
| TRX | TRON | Transaction receipt, TRC20 contract event or native transfer, destination/value and confirmations |
| BNB | BNB Smart Chain | Transaction receipt, native transfer or BEP20 Transfer event, token contract, block confirmations |
| XRP | XRP Ledger | Validated ledger transaction, destination, delivered amount, destination tag policy and ledger close time |
| USDT | TRON TRC20 | Exact approved USDT contract, Transfer event, recipient, amount and TRON finality |

## Release gate
Do not accept real customer funds until each enabled asset/network has an implemented adapter, test fixtures for valid and invalid transactions, rate-limit/backoff handling, monitoring, and an end-to-end test that activates the correct subscription exactly once.