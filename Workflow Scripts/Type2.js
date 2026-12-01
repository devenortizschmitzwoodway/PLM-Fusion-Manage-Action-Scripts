// ==========================================
// CONFIGURATION PARAMETERS
// ==========================================
var CONFIG = {
    // Master Record Field ID corresponding to this phase's document
    MASTER_DOC_FIELD: "PHASE_A_DOCUMENT",       // Update per phase (e.g., "PHASE_A_DOCUMENT", "PHASE_B_DOCUMENT")

    // Document Workspace Workflow Transition Custom ID to move it into Review
    WF_TRANSITION_TO_REVIEW: "SUBMIT_TO_REVIEW", // Custom ID of the Draft -> Review arrow in the Document workspace
    
    // Optional comment for the document's workflow audit history
    WF_COMMENTS: "Automatically transitioned to Review via Project workflow."
};

// ==========================================
// EXECUTION
// ==========================================

// 1. Find the linked Master Record from the Project context
var masterRecord = null;
var itemsList = item.workflowItems || item.masterRecords || item.relationships;

if (itemsList && itemsList.length > 0) {
    for (var i = 0; i < itemsList.length; i++) {
        var entry = itemsList[i];
        var candidate = entry.item ? entry.item : entry;
        if (candidate) {
            masterRecord = candidate;
            break;
        }
    }
}

if (!masterRecord) {
    throw "No Master Record found on the Project's Master Records tab.";
}

// 2. Retrieve the linked Document from the Master Record field
var docRef = masterRecord[CONFIG.MASTER_DOC_FIELD] || (masterRecord.getProperty ? masterRecord.getProperty(CONFIG.MASTER_DOC_FIELD) : null);

if (docRef === null || typeof docRef === "undefined") {
    throw "No document is linked in field '" + CONFIG.MASTER_DOC_FIELD + "' on the Master Record.";
}

// 3. Perform the workflow transition on the target document
if (typeof docRef.performWorkflowTransitionByCustomID === "function") {
    try {
        docRef.performWorkflowTransitionByCustomID(CONFIG.WF_TRANSITION_TO_REVIEW, CONFIG.WF_COMMENTS);
    } catch (eWf) {
        throw "Failed to transition linked document workflow to Review: " + eWf;
    }
} else {
    throw "The target document reference does not support custom ID workflow transitions.";
}