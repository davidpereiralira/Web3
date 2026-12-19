
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Webbb3 is an on-chain voting dapp in two independent parts:

- `Contracts/Webbb3.sol`: the Solidity voting contract. There is no Hardhat/Foundry setup in the repo, so it is compiled and deployed with external tooling.
- `dapp/`: a Vite + React + TypeScript front end using wagmi/viem, bootstrapped with `create-wagmi`.

User-facing UI text is in Brazilian Portuguese; code identifiers and contract revert messages are in English.

## Commands

Run from `dapp/` (npm; `.npmrc` sets `legacy-peer-deps`):

```sh
npm install
npm run dev        # Vite dev server
npm run build      # tsc type-check, then vite build
npm run preview    # serve the production build
npx tsc --noEmit   # type-check only
```

No test runner or linter is configured. `tsc` is the only static check, and it has `noUnusedLocals`/`noUnusedParameters` on, so an unused variable fails `npm run build` while `npm run dev` still works.

## Architecture

**Contract ↔ front end link is manual.** Nothing generates or syncs these, so a contract change means redeploying and then updating:

- `dapp/src/ABI.json`: the contract ABI
- `CONTRACT_ADDRESS` in `dapp/src/Vote.tsx`: the deployed address
- the `Voting` type in `dapp/src/Vote.tsx`, which mirrors the Solidity struct

**Chain.** `dapp/src/wagmi.ts` configures BSC Testnet only, and `Vote.tsx` reads from `config.chains[0]`. The deployed address must be on that first chain.

**UI flow.** There is no router. `App.tsx` renders `Login` or `Vote` depending on wagmi's `useConnection()` status. `wagmi.ts` declares no connectors; `Login` uses `connectors[0]`, i.e. whichever injected wallet wagmi discovers first, although the button says MetaMask.

**Contract model.** One voting is active at a time: `votings[currentVoting]`, with exactly two options and `choice` being 1 or 2. Only the owner can call `addVoting`, which immediately supersedes the current voting even if it is still open; its `timeToVote` is a duration in seconds, stored as an absolute `maxDate`. Each address gets one vote per voting. `getCurrentVoting()` reverts until the first voting has been added.

## Gotchas

- Dependencies are all `"latest"` in `package.json`; `package-lock.json` determines the real versions. The code targets wagmi v3 (e.g. `useConnection`, `useConnectors`), so v2 examples may not apply.
- `@wagmi/core` is imported in `Vote.tsx` but is only a transitive dependency through `wagmi`.
- viem returns `uint256` values as `bigint` at runtime, while the `Voting` type declares them as `number` and the result is cast. Convert before doing arithmetic with numbers or building a `Date`.
- `dapp/src/index.css` is the minified Bootstrap 5.3.8 stylesheet (over 200 KB) with the project's own rules appended at the end. Read only the tail, and add custom styles there. Bootstrap's JavaScript is not included.

## Git workflow

The user wants GitHub (`origin`, branch `main`) kept in sync with this machine. After finishing any change to the project, commit and push it without waiting to be asked:

1. Review `git status` and `git diff`. The repository is public: never commit private keys, seed phrases, `.env` files or API keys.
2. Run `npx tsc --noEmit` from `dapp/` if the front end changed. If it fails, still push, but tell the user what is failing.
3. Commit directly to `main`, one commit per subject, with a short message in Brazilian Portuguese.
4. Run `git push origin main`, then confirm that `git status -sb` shows nothing ahead or pending.

If the push is rejected because the remote has new commits, run `git pull --rebase origin main` and push again. Never force-push; if there are conflicts, ask the user.
