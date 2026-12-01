// ==========================================
// CONFIGURATION PARAMETERS
// ==========================================
var CONFIG = {
    // Master Record Field ID for the final stage document
    MASTER_DOC_FIELD: "PHASE_B_DOCUMENT",       // Update to your final phase document field (e.g., PHASE_B_DOCUMENT, RELEASE_DOCUMENT)

    // Document Workspace Workflow Transition Custom ID to move it into Approved (Lock State)
    WF_TRANSITION_APPROVE: "APPROVE_DOCUMENT",  // Custom ID of the Review -> Approved arrow in the Document workspace
    
    // Optional comment for the document's workflow audit history
    WF_COMMENTS: "Automatically approved and locked via Project final release workflow."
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

// 2. Retrieve the linked final Document from the Master Record field
var docRef = masterRecord[CONFIG.MASTER_DOC_FIELD] || (masterRecord.getProperty ? masterRecord.getProperty(CONFIG.MASTER_DOC_FIELD) : null);

if (docRef === null || typeof docRef === "undefined") {
    throw "No final document is linked in field '" + CONFIG.MASTER_DOC_FIELD + "' on the Master Record.";
}

// 3. Perform the workflow transition to move the final document to Approved / Locked state
if (typeof docRef.performWorkflowTransitionByCustomID === "function") {
    try {
        docRef.performWorkflowTransitionByCustomID(CONFIG.WF_TRANSITION_APPROVE, CONFIG.WF_COMMENTS);
    } catch (eWf) {
        throw "Failed to transition final document workflow to Approved: " + eWf;
    }
} else {
    throw "The target document reference does not support custom ID workflow transitions.";
}