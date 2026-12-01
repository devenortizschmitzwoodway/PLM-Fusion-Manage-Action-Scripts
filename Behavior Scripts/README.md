# Type6.js — Specs Matrix to Grid Tab Sync

Server-side JavaScript **Action** script for **Autodesk Fusion Manage** that extrapolates specification bounds (`Min`, `Nom`, `Max`) from an **Item Details** matrix (`Spec A` through `Spec E`) into rows on the **Grid** tab (`item.grid`) while preserving manually added Grid rows.

## Overview

* **Platform:** Autodesk Fusion Manage (Server-Side Action Script)
* **Script Type:** Action (`item.grid`)
* **Language:** JavaScript (ES5-compatible scripting environment)
* **Lock State Behavior:** Respects standard workflow **Lock** state behavior on the **Grid** tab

## How It Works

* Indexes existing Grid rows by `SPEC_NAME` so manually added rows or rows with non-matching spec names are left untouched.
* Adds a new Grid row via `item.grid.addRow()` only when at least one of `Min`, `Nom`, or `Max` has a value and the spec row does not already exist.
* Clears `SPEC_MIN`, `SPEC_NOM`, and `SPEC_MAX` on an existing synced row if all three matrix cells for that spec are cleared.
* Converts non-empty matrix values using `Number(...)` for numeric/integer Grid fields.

## Customization Before Deployment

* Replace placeholder Item Details Field IDs (`item.SPEC_A_MIN`, `item.SPEC_A_NOM`, `item.SPEC_A_MAX`, etc.) in `specMatrix` with exact internal Field IDs from **Workspace Manager**.
* Replace placeholder Grid tab Field IDs (`SPEC_NAME`, `SPEC_MIN`, `SPEC_NOM`, `SPEC_MAX`) with exact internal Field IDs from the workspace's **Grid** tab configuration.
* Add or remove entries in `specMatrix` if your matrix has more or fewer than `Spec A`–`Spec E`.

## Setup & Testing

1. Create the script under **Administration > System Configuration > Scripting** with type **Action**.
2. Link it under **Workspace Manager > [Workspace] > Behaviors** (*On Create* / *On Edit*) or in **Workflow Editor** transition actions.
3. Test on a non-production record or sandbox scope first, verifying field IDs and checking the item's **History / Audit** tab and script logs.