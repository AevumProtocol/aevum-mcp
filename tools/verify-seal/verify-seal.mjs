#!/usr/bin/env node
// verify-seal: check an Aevum seal yourself, without trusting Aevum's website.
//
//   node verify-seal.mjs <file | https://url | 0xFINGERPRINT> [--rpc https://your-ethereum-rpc] [--receipt receipt.json]
//
// 1. Fingerprint = keccak-256 of the exact bytes of the file (or the 0x value you pass).
// 2. Gets the seal receipt (Merkle proof + Ethereum transaction) from Aevum's public API, or from --receipt.
// 3. Recomputes the Merkle root from your fingerprint and the proof (sorted-pair keccak-256).
// 4. Reads the transaction from an Ethereum node YOU choose and checks it was sent by Aevum's attestor
//    and carries "aevum-anchor-v1:<batch>:" + that root. Prints the block time.
// What a pass means: this exact file existed, unchanged, no later than that block. It does not mean the file is true.
import { readFile } from "node:fs/promises";
import { ethers } from "ethers";

const ATTESTOR = "0x422f6f0755bD784D64416701A552344C8749e617";
const API = "https://app.aevumprotocol.io/api/anchor?hash=";
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const target = args.find((a, i) => !a.startsWith("--") && !["--rpc", "--receipt"].includes(args[i - 1]));
const rpcUrl = opt("--rpc") || "https://ethereum-rpc.publicnode.com";
const H = (a, b) => (a.toLowerCase() <= b.toLowerCase() ? ethers.keccak256(ethers.concat([a, b])) : ethers.keccak256(ethers.concat([b, a]))).toLowerCase();
export const rootFromProof = (leaf, proof) => (proof || []).reduce((h, p) => H(h, p), leaf.toLowerCase());
const fail = (m) => { console.log("FAIL: " + m); process.exit(1); };

async function fingerprintOf(t) {
  if (/^0x[0-9a-fA-F]{64}$/.test(t)) return t.toLowerCase();
  const bytes = /^https?:\/\//.test(t) ? new Uint8Array(await (await fetch(t)).arrayBuffer()) : new Uint8Array(await readFile(t));
  return ethers.keccak256(bytes).toLowerCase();
}

async function main() {
  if (!target) fail("usage: node verify-seal.mjs <file | url | 0xfingerprint> [--rpc URL] [--receipt receipt.json]");
  const fp = await fingerprintOf(target);
  console.log("Fingerprint (keccak-256):", fp);
  const rec = opt("--receipt") ? JSON.parse(await readFile(opt("--receipt"), "utf8")) : await (await fetch(API + fp)).json();
  const r = (rec.receipts || []).find((x) => x.batch && x.proof) || null;
  if (!r) fail("no anchored seal found for this fingerprint (it may be pending, or the file differs from what was sealed)");
  if (r.hash.toLowerCase() !== fp) fail("receipt is for a different fingerprint");
  const root = rootFromProof(fp, r.proof);
  if (root !== r.batch.root.toLowerCase()) fail("Merkle proof does not lead to the batch root");
  console.log(`Merkle proof OK: ${r.proof.length} steps to root ${root}`);
  const provider = new ethers.JsonRpcProvider(rpcUrl, 1, { staticNetwork: true });
  const tx = await provider.getTransaction(r.batch.txHash);
  if (!tx) fail("transaction not found on Ethereum: " + r.batch.txHash);
  if (tx.from.toLowerCase() !== ATTESTOR.toLowerCase()) fail("transaction was not sent by Aevum's attestor " + ATTESTOR);
  const expected = ethers.hexlify(ethers.concat([ethers.toUtf8Bytes(`aevum-anchor-v1:${r.batch.id}:`), root])).toLowerCase();
  if (tx.data.toLowerCase() !== expected) fail("transaction data does not contain this batch root");
  const rc = await provider.getTransactionReceipt(tx.hash);
  if (!rc || rc.status !== 1) fail("transaction did not succeed");
  const block = await provider.getBlock(rc.blockNumber);
  console.log(`PASS: sealed in Ethereum block ${rc.blockNumber} at ${new Date(Number(block.timestamp) * 1000).toISOString()}`);
  console.log(`Tx: https://etherscan.io/tx/${tx.hash}  (checked against ${rpcUrl})`);
  console.log("Meaning: this exact data existed, unchanged, no later than that block. It does not show the data is true.");
}
if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => fail(e.message));
