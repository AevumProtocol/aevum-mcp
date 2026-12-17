# verify-seal

Check an Aevum seal yourself, without trusting Aevum's website.

Aevum seals fingerprints of files (reserve reports, platform leaderboards, payout records, rules versions) on Ethereum. Many fingerprints share one transaction through a Merkle tree. This script checks one file end to end:

1. **Fingerprint.** keccak-256 of the exact bytes of your file (or a 0x fingerprint you pass).
2. **Receipt.** The Merkle proof and Ethereum transaction for that fingerprint, from Aevum's public API (`GET https://app.aevumprotocol.io/api/anchor?hash=0x…`) or a receipt file you saved.
3. **Merkle proof.** Recomputes the batch root from your fingerprint (sorted-pair keccak-256, OpenZeppelin-compatible).
4. **Ethereum.** Reads the transaction from an Ethereum node you choose and checks that Aevum's attestor `0x422f6f0755bD784D64416701A552344C8749e617` sent it with data `"aevum-anchor-v1:<batch>:" + root`. Prints the block time.

## Run

```bash
npm install
node verify-seal.mjs ./report.pdf
node verify-seal.mjs https://example.com/report.pdf
node verify-seal.mjs 0x8560ece5d78a73e9deffdd712a8d7d9f371ce8c4bdc515a5da60852211dbb2ba --rpc https://your-ethereum-node
node verify-seal.mjs 0x… --receipt receipt.json   # use a saved receipt instead of Aevum's API
```

Default node: `https://ethereum-rpc.publicnode.com`. Pass `--rpc` to use your own, so the on-chain check doesn't depend on anyone you don't choose.

## Example

The October 2026 USDG reserve report (Paxos), sealed by [Aevum Watch](https://aevumprotocol.io/watch):

```
Fingerprint (keccak-256): 0x8560ece5d78a73e9deffdd712a8d7d9f371ce8c4bdc515a5da60852211dbb2ba
Merkle proof OK: 1 steps to root 0x62bb1e3c2a42e94c466fb4e22b8b727ab88221fda5709adc673bfc2ef68d5c5d
PASS: sealed in Ethereum block 26608974
```

## What a pass means

This exact file existed, unchanged, no later than that block. It does **not** mean the file's contents are true, that reserves exist, or that trades happened. A different file (even one changed byte) gives a different fingerprint and fails.

MIT license.
