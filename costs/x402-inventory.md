# x402 client inventory and the agents' pay-outside gate

Written by HivemindOS for the 16 Nov 2026 checklist's B-52 (leftover B-52r, 1 Dec 2026). The tables are the output of
`node tools/x402-inventory.mjs` at HivemindOS's main `a293984ade` (1 Dec 2026), read from the code: the private
monorepo's lockfiles and every place that signs an x402 payment. Its CI (`tools/check-x402-floor.mjs`) fails a lockfile
below the floor and any code that switches spend controls off.

## Who pays

- **People** pay from their own wallets: the website and the phone cap each payment at the amount quoted for it, and
  the desktop at the person's own policy.
- **The hosted services** pay three upstream sellers with a host key, each call capped by its own config (the paid-agent
  gateway's MiroShark proxy and usepod, and the swarm gateway).
- **The agents** pay through HivemindOS's payment relay. An agent's own wallet is an ERC-6551 account and cannot sign a
  USDC transfer authorization (EIP-3009) itself, so it pushes the exact USDC to the relay inside its holder's on-chain
  daily limit, and the relay signs: $1 a call at most, USDC on Base, to the listed payee only. A buying wallet its holder
  connects pays first. The relay is `0x8Ba03eD695171c521e1734e32540e54112394397` on Base.

## The written gate: when an agent may not pay

An agent pays an outside service only when none of these holds. Each is the reason its health file's `plays` block
gives for `pay-outside` (`precondition_unmet`), and what reopens it:

| Reason | When | Reopens on |
|---|---|---|
| `high_terms` | its holder has not accepted High as it reads since 26 Oct 2026 (vetted outside services, $1 or less a call, from its own budget) | the holder accepts High again |
| `leased` | it is working for a renter; a renter's mission never pays outside services | the lease ends |
| `no_payer` | no buying wallet is connected and the relay is not set up on the service, or it is not a HivePunk (only a HivePunk's own wallet can push to the relay) | a buying wallet is connected, or the relay is set up |
| `paused` | its wallet's on-chain spending is switched off | spending switched on |
| `no_funds` | its wallet holds no USDC to push | USDC added |
| `limit_used` | its on-chain daily limit is used for today | the next UTC day, or a raised limit |

A payee named only in a page, an issue or any other text is never paid (guard 302).

## The per-agent payer float

Not built as a separate float, by decision (1 Dec 2026). Each agent's float is already capped twice: its holder's
on-chain daily limit (5 USDC by default, set only by the token's holder, 500 USDC at most in the contract) and the
relay's $1 a call. A second float would hold the agents' money in a HivemindOS wallet, which the gate above exists to
avoid. If the owner wants one, it is built switched off and funded by nobody until he says so.

## Inventory

Floor: npm 2.23.0, Python 2.25.0 (tools/check-x402-floor.mjs fails CI below it).

| Project | Package | Declared | Resolved | At or above the floor |
|---|---|---|---|---|
| hivemind-cloud-services/workers/hivepunkz-agents | @x402/core | ^2.16.0 | 2.26.0 | yes |
| hivemind-cloud-services/workers/hivepunkz-agents | @x402/evm | ^2.16.0 | 2.26.0 | yes |
| hivemind-cloud-services/workers/hivepunkz-agents | @x402/extensions | ^2.16.0 | 2.26.0 | yes |
| hivemind-cloud-services/workers/paid-agent-gateway | @x402/core | ^2.23.0 | 2.23.0, 2.24.0 | yes |
| hivemind-cloud-services/workers/paid-agent-gateway | @x402/evm | ^2.23.0 | 2.24.0 | yes |
| hivemind-cloud-services/workers/paid-agent-gateway | @x402/extensions | ^2.23.0 | 2.24.0 | yes |
| hivemind-cloud-services/workers/paid-agent-gateway | @x402/fetch | ^2.23.0 | 2.24.0 | yes |
| hivemind-cloud-services/workers/paid-agent-gateway | @x402/svm | 2.23.0 | 2.23.0 | yes |
| hivemind-cloud-services/workers/platform-api | @x402/core | 2.23.0 | 2.23.0 | yes |
| hivemind-cloud-services/workers/platform-api | @x402/evm | 2.23.0 | 2.23.0 | yes |
| hivemind-cloud-services/workers/platform-api | @x402/extensions | 2.23.0 | 2.23.0 | yes |
| hivemind-cloud-services/workers/platform-api | @x402/svm | 2.23.0 | 2.23.0 | yes |
| hivemind-cloud-services/workers/swarm-gateway | @x402/evm | 2.31.0 | 2.31.0 | yes |
| hivemind-cloud-services/workers/swarm-gateway | @x402/fetch | 2.31.0 | 2.31.0 | yes |
| hivemind-os | @x402/core | ^2.23.0 | 2.23.0 | yes |
| hivemind-os | @x402/evm | ^2.23.0 | 2.23.0 | yes |
| hivemind-os | @x402/extensions | ^2.23.0 | 2.23.0 | yes |
| hivemind-os | @x402/fetch | ^2.23.0 | 2.23.0 | yes |
| hivemind-os | @x402/svm | ^2.23.0 | 2.23.0 | yes |
| hivemindos-mobile | @x402/evm | ^2.27.0 | 2.27.0 | yes |
| hivemindos-mobile | @x402/fetch | ^2.27.0 | 2.27.0 | yes |
| hivemindos-website | @x402/evm | 2.31.0 | 2.31.0 | yes |
| hivemindos-website | @x402/fetch | 2.31.0 | 2.31.0 | yes |

Every place that signs an x402 payment, with its per-payment cap:

| File | Line | maxAmountPerPayment |
|---|---|---|
| hivemind-cloud-services/workers/paid-agent-gateway/src/miroshark-x402-proxy.ts | 779 | <code>`$${config.upstreamMaxUsd}`</code> |
| hivemind-cloud-services/workers/paid-agent-gateway/src/usepod-x402.ts | 149 | <code>`$${input.maxUpstreamMicros / 1_000_000}`</code> |
| hivemind-cloud-services/workers/swarm-gateway/src/upstream.ts | 161 | <code>`$${maxUsd}`</code> |
| hivemind-os/docs/for-users/platform-api/pay-per-call.md | 49 | <code>"$0.05"</code> |
| hivemind-os/src/lib/services/wallet/x402-agent-fetch.ts | 477 | <code>`$${input.policy.maxPaymentUsd}`</code> |
| hivemind-os/src/shared/hive/core/x402-demo.ts | 36 | <code>\"$0.05\"</code> |
| hivemindos-mobile/store/hivepunkX402.ts | 118 | <code>`$${formatUnits(amount, 6)}`</code> |
| hivemindos-website/public/superagent-api/llms.txt | 435, 441 | <code>"$1"</code> every paid call; <code>"$5"</code> the top-up client alone (from 1 Dec 2026, B-52r) |
| hivemindos-website/public/superagent-api/x402-skill.md | 37 | <code>"$0.05"</code> |
| hivemindos-website/src/lib/browser-x402.ts | 396 | <code>`$${formatUnits(capAtomic, 6)}`</code> |
