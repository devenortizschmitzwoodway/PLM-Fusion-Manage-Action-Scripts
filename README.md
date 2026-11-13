# Autodesk Fusion Manage: Multi-Phase Document Management Scripts

This repository contains server-side JavaScript automation scripts designed for Autodesk Fusion Manage to orchestrate a multi-phase document management system. These scripts link Project lifecycles to Master Records and phase-specific Design Documents, automating creation, revisioning, workflow transitions, and state locking across project stages.

---

## Architecture & Core Concepts

* **Master Records & Documents:** Master Records reference documents in phase-specific picklist fields (e.g., `PHASE_A_DOCUMENT`, `PHASE_B_DOCUMENT`).
* **Naming Convention:** Document names are dynamically compiled from Master Record properties (such as Product Code and Product Name) combined with stage markers, enforcing strict workspace character limits.
* **Revisioning:** Subsequent phases or revisions clone existing documents (`cloneItem()`), increment revision integers, and link back via previous version references.

---

## Script Classification & Mapping

The repository scripts are structured into distinct behavioral types based on the project workflow lifecycle:

| Script Type | Action Performed | Condition / Trigger Run Under |
| :--- | :--- | :--- |
| **Type 1** | Creates the document for the newly entered phase. | The project enters the first phase where a record is required (first phase only). |
| **Type 2** | Moves the document’s workflow from `Draft` to `Review`. | The project moves from the respective phase to that phase’s review state (e.g., *Submit to Review A* or *Submit to Review B*). |
| **Type 3** | Moves the document’s workflow from `Review` to `Approved` (the lock state). | The project moves from the final design review to final release/approval (last phase only). |
| **Type 4** | Moves the document’s workflow from `Review` back to `Draft`. | The project rolls back via a decline transition (e.g., *Decline Back to Phase*). |
| **Type 5** | Combines creation/duplication for the new phase while simultaneously moving the *previous* phase’s document from `Review` to `Approved` (lock state). | The project enters a subsequent phase after the first phase. |

---

## Configuration

Each script features a configurable `CONFIG` block at the top allowing easy adaptation across different workspaces, fields, and custom workflow IDs:

```javascript
var CONFIG = {
    // Workspace IDs
    DOC_WORKSPACE_ID: "WS_DESIGN_DOCUMENTS_B_QP1",
    MASTER_WORKSPACE_ID: "WS_MASTER_RECORDS_QP1",

    // Master Record Field IDs
    MASTER_DOC_FIELD: "PHASE_B_DOCUMENT",
    PREV_MASTER_DOC_FIELD: "PHASE_A_DOCUMENT",

    // Document Workspace Field IDs
    DOC_NAME_FIELD: "DOCUMENT_NAME",
    DOC_PROJECT_FIELD: "PROJECT",
    DOC_REVISION_FIELD: "DOCUMENT_REVISION",
    DOC_PREV_VERSION_FIELD: "PREVIOUS_VERSION",

    // Character Limit & Stage Naming
    DOC_NAME_CHAR_LIMIT: 127,
    STAGE_NAME: "Phase B",

    // Document Workflow Transition Custom IDs
    WF_TRANSITION_SUBMIT: "SUBMIT_TO_REVIEW",
    WF_TRANSITION_APPROVE: "APPROVE_DOCUMENT",
    WF_TRANSITION_DECLINE: "DECLINE_DOCUMENT"
};
```

---

## Workflow Alignment

* **Project Workflow:** Triggers scripts during phase transitions (`Start Project`, `Submit to Review`, `Approve for Phase B`, `Decline Back to Phase`, and `Approve for Release`).
* **Document Workflow:** Automatically advances or rolls back individual phase documents across `Draft`, `Review`, and `Approved` (lock state) in sync with the parent project.

---

## Requirements

* Autodesk Fusion Manage Server-Side JavaScript Environment.
* Workspace-level workflow configurations equipped with valid Custom IDs for transitions (e.g., `SUBMIT_TO_REVIEW`, `APPROVE_DOCUMENT`, `DECLINE_DOCUMENT`).