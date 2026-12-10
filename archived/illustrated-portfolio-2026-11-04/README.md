# Illustrated portfolio exploration

Archived at the user's request. The active portfolio was restored to its previous professional design. This archive preserves the full illustrated redesign as a Git patch, including binary artwork, the licensed Quicksand font, component changes, configuration changes and deleted files.

Base revision: `200bf79859e34c9550ad92f33c388d4247d453f9`.

From the repository root, check and restore the exploration with:

```sh
git apply --check --binary archived/illustrated-portfolio-2026-11-04/redesign.patch
git apply --binary archived/illustrated-portfolio-2026-11-04/redesign.patch
```

The patch was applied to a disposable export of the base revision and every resulting file was checked against its SHA-256. `manifest.json` records the paths and checksums. No redesign commit was created or pushed.
