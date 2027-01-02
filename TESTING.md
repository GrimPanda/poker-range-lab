# KedderKards stability notes

Run the dependency-free regression checks before each release:

```sh
node --check app.js
node --test tests/*.test.cjs
```

- **coach.js** is the single pure decision model. The UI and journal consume its structured action, amount, confidence, title, and reason. An ambiguous suggestion has no action, so it cannot be accidentally auto-recorded.
- The seat context stores the original table size and seat and locks on a recorded action or a full flop. Remaining opponents still drive equity. A new hand unlocks the seat and restores the original table size. 
- **storage.js** groups versioned state by hand, settings, layout, and pet; the canonical `kedder-journal-v1` remains unchanged. Legacy fields are copied lazily and kept for recovery; no existing journal is deleted by migration. Writes are deduplicated, storage errors are shown, and the journal detects conflicting writes from another current-version tab. Close old app tabs before upgrading because old clients do not participate in conflict protection.

The companion game is now maintained separately in Wheekwood. The poker entry has no game scripts, card-runner timers, cottage UI or Practice Coin awarding. Prior game source remains in the v1.99.26 Git history. No browser storage keys are deleted; poker and historical game saves remain on the device. The journal keeps existing legacy metadata.

Release checklist: practice hand in Learning mode, confirmed suggestion, different action, win/loss/split journal result, refresh, Undo, new-hand reset, early-seat lock after opponents fold, heads-up selector, Pro mode, saved preferences. All practice records should be removed afterward. Keep displays and storage backwards compatible; do not clear browser data to upgrade.
