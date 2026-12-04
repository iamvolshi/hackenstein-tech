# Hackenstein

**Never lies. Learns lessons. Develops identity through use.**

Eleven apps stitched into one record-keeping machine, fronted by three Frankenstein personas: the 1818 Book creature, the 1931 Movie monster, and the 1974 Young Frankenstein creature. Each voice runs on a different model. All three read and write one shared, append-only record, so what one learns, every voice knows.

Built for [Kiroween 2026](https://kiroween.devpost.com/) with Kiro, in the Frankenstein category.

## What it does

- **Chat with three Frankensteins.** Every turn is written to the record with its evidence. The right column shows the machine working: what KATIE recorded, what ERIE found, what ELLE learned.
- **It knows who you are.** State your name and it becomes an object in the record with its own KID. State a fact about yourself and the Curator catalogs it on your folder the same turn. Switch voices, switch models: the record carries the knowledge, not the model.
- **Attach a GitHub repo and ask.** Sherlock catalogs every file, reads what it can read, and says plainly what it skipped. Answers carry the file and the KID behind them, graded SUPPORTED, WEAK_SUPPORT, or NO_SUPPORT. Ask what the repo cannot answer and it refuses instead of inventing. Try the demo repo: `iamvolshi/hackenstein-demo`.
- **It learns.** ELLE turns corrections into lessons, holds debatable ones as open questions, and keeps working the record in the background between turns.
- **Nothing is faked.** Empty states say so. When it doesn't know, it says so.

## The eleven apps

ERIE (retrieval with provenance), KATIE (the append-only record; every thing born with a KID), ELLE (lessons from corrections), ARCHE (the voices), SHERLOCK (repo search with a calibrated confidence gate), PEEP and RATR (inspection), CURATOR (folders for people and subjects), WATSON (transcription), ROSIE (local drive), TEMPE (the clock).

ROSIE is how Hackenstein reaches your own computer. A web page cannot touch your hard drive, so local access is installed, not assumed: install the Rosie extension and she bridges Hackenstein to your own drive, with your say-so. The hosted demo runs without her. Attach a GitHub repo there, or install Rosie and work from your own folders.

## Run it

```sh
cd audit-ui
npm install
npm test        # 728 tests
npm run build   # tsc + vite build
```

The live app reads three services: the connector (chat + record), Sherlock (repo search), and Watson (transcription). Build with their URLs as `VITE_CONNECTOR_URL`, `VITE_SHERLOCK_URL`, `VITE_WATSON_URL`. The connector and Sherlock services live in their own repos ([iamvolshi/bots](https://github.com/iamvolshi/bots), [iamvolshi/NewSherlock](https://github.com/iamvolshi/NewSherlock)).

## How Kiro was used

Spec-first: 21 specs under `.kiro/specs/`, executed in order with review gates. Hooks run test + typecheck on every save and enforce no file over 500 lines. Steering files carry the house rules (the KID doctrine, display-only honesty). Kiro Crew built; a verifier pass re-ran every suite and repaired defects directly. Property-based tests (fast-check) caught real bugs during the build. Suites: 728 app tests, 436 connector tests, 780 Sherlock tests.

## Disclosure, what predates this project

The Kiroween rules require disclosing pre-existing work. This repository was created November 9, 2026, and its code was written during the submission window. The record design it implements (KIDs, the append-only record, authority grading) is the founder's prior published work, disclosed here; the implementation in this repo is new. Standard development resources (Vite, TypeScript, Vitest, fast-check) were used under their own licenses.

## License

MIT. See LICENSE.
