// ==========================================
// CONFIGURATION PARAMETERS
// ==========================================
var CONFIG = {
    // Master Record Field ID corresponding to the phase document being declined
    MASTER_DOC_FIELD: "PHASE_B_DOCUMENT",       // Update per phase (e.g., "PHASE_A_DOCUMENT", "PHASE_B_DOCUMENT")

    // Document Workspace Workflow Transition Custom ID to move it back to Draft
    WF_TRANSITION_DECLINE: "DECLINE_DOCUMENT",  // Custom ID of the Review -> Draft (or Decline) arrow in the Document workspace
    
    // Optional comment for the document's workflow audit history
    WF_COMMENTS: "Automatically declined and returned to Draft due to Project workflow rejection."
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
    throw "No document is linked in field '" + CONFIG.MASTER_DOC_FIELD + "' on the Master Record to decline.";
}

// 3. Perform the workflow transition on the target document to push it back to Draft
if (typeof docRef.performWorkflowTransitionByCustomID === "function") {
    try {
        docRef.performWorkflowTransitionByCustomID(CONFIG.WF_TRANSITION_DECLINE, CONFIG.WF_COMMENTS);
    } catch (eWf) {
        throw "Failed to transition linked document workflow back to Draft: " + eWf;
    }
} else {
    throw "The target document reference does not support custom ID workflow transitions.";
}