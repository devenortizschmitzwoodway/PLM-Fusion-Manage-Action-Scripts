# PLM Fusion Manage Action Scripts

A dump and scratchpad repo for server-side JavaScript scripts used in **Autodesk Fusion Manage** PLM workspaces, put together with help from Gemini.

## What This Is

Mostly working drafts, prototypes, and snippets I've built while figuring out Fusion Manage scripting patterns. Some are wired up for specific workspace layouts and field IDs, others are just proofs of concept to test an idea before rolling anything out.

## The Scripts (`Type 1`–`Type 6`)

* **Type 1:** Creates a phase document when a project enters the first phase that needs one (first phase only).
* **Type 2:** Moves a document's workflow from `Draft` to `Review` when the project enters a review transition (e.g., *Submit to Review A* or *Submit to Review B*).
* **Type 3:** Moves a document's workflow from `Review` to `Approved` (the lock state) on the final release transition (last phase only).
* **Type 4:** Kicks a document back from `Review` to `Draft` if a review gets declined (e.g., *Decline Back to Phase*).
* **Type 5:** Handles mid-project handoffs—clones/creates the next phase's document (`cloneItem()`) while moving the previous phase's document from `Review` to `Approved` (lock state).
* **Type 6:** Pulls `Min`, `Nom`, and `Max` spec values from an Item Details matrix (`Spec A`–`Spec E`) into the **Grid** tab (`item.grid`) without wiping out manually added rows.

## How They Fit Together

* **Phase flow (`Type 1` → `Type 2` → `Type 5` / `Type 3`):** Project transitions drive document states across `Draft`, `Review`, and `Approved` as work moves from initial creation into reviews, between phases, and finally into a locked state.
* **Rollbacks (`Type 4`):** The reverse of `Type 2` when something gets sent back to `Draft` for rework.
* **Record relationships:** The lifecycle scripts tie Projects, Master Records (phase picklists, naming, character limits), and phase Design Documents (revisions and previous-version links) together.
* **Grid sync (`Type 6`):** Stays local to item specs and `item.grid` rather than cross-phase document workflows, while respecting normal Grid lock behavior and letting manual rows sit alongside synced ones.

## Heads-Up

* Double-check internal Field IDs and workflow transition Custom IDs before running any of these—copy-pasting raw IDs from one workspace to another will break fast.
* Test in a sandbox or non-production record first, especially when touching locked states or live workflows.