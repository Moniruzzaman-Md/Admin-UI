# Supplier phone numbers — missing backend rule

**Rule:** before validating and saving a supplier phone, remove **one** leading `0` from `number`, unless `dial` is `+39`, `+378`, `+379` or `+225` (these countries keep the 0).

Run it before the existing length and duplicate checks, so `0123456789` and `123456789` count as the same number.

| dial | number sent | saved |
|---|---|---|
| +60 | `0123456789` | `123456789` |
| +880 | `01712345678` | `1712345678` |
| +60 | `123456789` | `123456789` (no change) |
| +39 | `0612345678` | `0612345678` (0 kept) |

**Existing data:** apply the same rule once to every saved supplier phone.
