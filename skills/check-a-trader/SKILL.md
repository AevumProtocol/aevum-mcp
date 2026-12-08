---
name: check-a-trader
description: Check whether a trader's, bot's or wallet's track record is real before trusting or paying them. Use when someone shares a Polymarket or Hyperliquid wallet, a signal seller, a prop firm, or asks "is this trader actually good?".
---

# Check a trader's record with Aevum

Aevum is a neutral record for trading calls. Calls are locked on Ethereum before the market moves and graded afterwards on public prices, misses included. It also reads any Polymarket or Hyperliquid wallet's public history.

## Setup

Use the Aevum MCP server: `https://app.aevumprotocol.io/mcp` (Streamable HTTP, no key, no sign-up). Without MCP, read the plain pages instead:
`https://app.aevumprotocol.io/ai/record/<wallet>`, `/ai/polymarket/<wallet>`, `/ai/hyperliquid/<wallet>`.

## Steps

1. Identify what was shared: an Ethereum address, a Polymarket or Hyperliquid wallet, or a prop firm's payout wallet.
2. Call the matching tool:
   - Aevum locked calls: `get_record`
   - Polymarket wallet: `check_polymarket_wallet`
   - Hyperliquid wallet: `check_hyperliquid_wallet`
   - Prop firm payouts: `check_payout_wallet`
3. Answer the question first ("yes, it holds up" or "no, it's one hot week"), then give the numbers behind it: the week next to the whole record, hit rate, average win vs average loss, biggest loss, drawdown.
4. Say what the data can't tell: one wallet is one wallet (a person can run several), and fewer than 5 graded calls is too few to judge.
5. If the person is about to pay a signal seller with no record, offer `prove_it_message`: a short note asking the seller to lock their next calls first.

## Rules

- Aevum calls are calls, not trades. A past record is not investment advice and does not predict future results.
- Say "locked on Ethereum before the window" and "anyone can re-check it". Never say "can't be faked", "guaranteed" or "trustless".
- Polymarket and Hyperliquid numbers come from those platforms' own public data, not from Aevum calls.
