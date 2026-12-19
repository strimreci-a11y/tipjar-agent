# TipJar Agent 🫙

**Creator micropayments on Stellar, split by an agent in one transaction.**

Small creators in Indonesia wait weeks for platform payouts and lose a cut at
every step. Their editors and musicians often wait even longer — or never get
paid at all. TipJar Agent fixes the split at the moment of the tip:

1. A fan tips the creator in XLM (testnet in this demo).
2. The agent reads the tip message. Mention a collaborator ("Editor-nya
   keren!") and the agent boosts that person's share.
3. Everyone is paid **instantly and atomically** in a single Stellar
   transaction with multiple payment operations — publicly verifiable,
   no platform in the middle.

## Run it

```bash
npm install
cp .env.example .env   # fill with testnet addresses + a funded fan secret
npm start              # http://localhost:4173
npm test
```

Without `FAN_SECRET` the app runs in demo mode (splits are computed and shown,
nothing is sent). Fund testnet accounts free at
[friendbot.stellar.org](https://friendbot.stellar.org).

## Testnet evidence

Real split-tip transactions from this codebase are listed in
[TESTNET-EVIDENCE.md](TESTNET-EVIDENCE.md), e.g. a 10 XLM tip split
5 / 3.75 / 1.25 XLM to creator / editor / musician because the fan mentioned
the editor:
`e47d03285beff260c12ac80eea9fb842abd9f41113507cb54f3d3f53600c7a0a`
([explorer](https://stellar.expert/explorer/testnet/tx/e47d03285beff260c12ac80eea9fb842abd9f41113507cb54f3d3f53600c7a0a)).

## How it works

- `lib.js` — the agent's split logic (default shares + mention boost,
  exact 7-decimal XLM rounding, remainder to the last collaborator).
- `stellar.js` — Horizon testnet helpers: friendbot funding, balances, and
  `sendSplit()` building one multi-operation payment transaction.
- `server.js` + `public/index.html` — dashboard: team & shares, tip form,
  recent tips with explorer links.

## Roadmap

- Fan wallets via Freighter instead of a server-held demo key.
- Per-creator tip pages and QR codes for live streams.
- Stablecoin tips (USDC on Stellar) with IDR display.
- Agent rules creators can edit in plain language.

Built for **Stellar Hacks: Full Orbit** (Dec 2026). MIT license.
