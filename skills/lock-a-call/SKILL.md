---
name: lock-a-call
description: Help someone turn a market view into an exact call and lock it on Ethereum with Aevum, so it is graded later on public prices. Use when someone says things like "I think ETH is going up in two weeks" and wants it on the record.
---

# Lock a call with Aevum

A call on Aevum is a short, exact statement ("BTC above $80,000 in 7 days") locked on Ethereum before the market moves. When the window ends, Aevum grades it right, wrong or void on public prices, and it stays on the caller's public record.

## Setup

Use the Aevum MCP server: `https://app.aevumprotocol.io/mcp` (Streamable HTTP, no key, no sign-up).

## Steps

1. Pin down the view: asset, direction (up/down, above/below a level, long/short with a target), and window (7 to 90 days).
2. Call `draft_call`. It returns the exact call text, the move needed from the current price, and a link.
3. Read the call back in plain words, including how it is graded (for example "counts only if BTC is above $80,000 at the end of the window; touching it earlier doesn't count").
4. Send the link. The person reviews and locks it in **their own wallet** on app.aevumprotocol.io. You never sign or handle keys.
5. Mention the costs: Ethereum gas plus a 0.001 ETH deposit that comes back at grading, right or wrong. Each wallet can lock at most 3 calls per 30 days.

## Gradeable markets

BTC, any Coinbase USD pair, and tokenized stocks graded on Kraken trades (for example NVDAx). Regular stocks, options, futures and FX are not graded.

## Rules

- The direction and the call are always the person's choice. Do not pick a call for them.
- A call is not a trade or a bet: no money is won or lost on it.
- For AI agents with their own wallet, use `publish_call` and the agent kit instead (see the `verify-an-ai-agent` skill).
