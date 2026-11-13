// ==========================================
// CONFIGURATION PARAMETERS
// ==========================================
var CONFIG = {
    // Workspace IDs
    DOC_WORKSPACE_ID: "WS_DESIGN_DOCUMENTS_B_QP1",  // Target Document Workspace ID
    MASTER_WORKSPACE_ID: "WS_MASTER_RECORDS_QP1",   // Master Record Workspace ID

    // Master Record Field IDs
    MASTER_DOC_FIELD: "PHASE_B_DOCUMENT",           // Picklist field for current phase document on Master Record
    PREV_MASTER_DOC_FIELD: "PHASE_A_DOCUMENT",      // Picklist field for previous phase document on Master Record

    // Document Workspace Field IDs
    DOC_NAME_FIELD: "DOCUMENT_NAME",                // Document Name field
    DOC_PROJECT_FIELD: "PROJECT",                   // Picklist field on Doc pointing back to Project
    DOC_REVISION_FIELD: "DOCUMENT_REVISION",        // Integer field for document revision
    DOC_PREV_VERSION_FIELD: "PREVIOUS_VERSION",     // Field on Document pointing to its previous version
    
    // Character Limit & Stage Naming
    DOC_NAME_CHAR_LIMIT: 127,
    STAGE_NAME: "Phase B",

    // Document Workflow Transition Custom IDs for locking the previous phase document
    WF_TRANSITION_APPROVE: "APPROVE_DOCUMENT",      // Transition Custom ID to move previous doc from Review -> Approved
    WF_COMMENTS: "Automatically approved upon subsequent phase entry."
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

// 2. Check if the Master Record already has an existing Doc linked for this phase
var existingDocRef = masterRecord[CONFIG.MASTER_DOC_FIELD] || (masterRecord.getProperty ? masterRecord.getProperty(CONFIG.MASTER_DOC_FIELD) : null);
var targetDoc = null;

// Extract the precise name/title fields from the Master Record (e.g., Product Code + Product Name)
var masterName = "";
try {
    var prodCode = masterRecord.PRODUCT_CODE || masterRecord.CODE || "";
    var prodName = masterRecord.PRODUCT_NAME || masterRecord.NAME || masterRecord.TITLE || "";
    
    if (prodCode && prodName) {
        masterName = prodCode + " - " + prodName;
    } else {
        masterName = prodName || prodCode || masterRecord.title || masterRecord.name || "";
    }
} catch (eField) {}

// Fallback if fields weren't direct properties
if (!masterName || masterName.indexOf("DescriptorBean") !== -1 || masterName.indexOf("@") !== -1) {
    try {
        if (typeof masterRecord.getTitle === "function") {
            masterName = masterRecord.getTitle();
        } else if (masterRecord.descriptor) {
            masterName = masterRecord.descriptor.toString();
        }
    } catch (eDesc) {}
}

masterName = String(masterName || "MasterRecord");
if (masterName.indexOf("DescriptorBean") !== -1 || masterName.indexOf("@") !== -1 || masterName === "Master") {
    masterName = "MasterRecord";
}

// Construct default document name based on the Master Record and enforce the character limit
var rawDocName = masterName + " - " + CONFIG.STAGE_NAME + " Doc";
var defaultDocName = rawDocName.length > CONFIG.DOC_NAME_CHAR_LIMIT ? rawDocName.substring(0, CONFIG.DOC_NAME_CHAR_LIMIT) : rawDocName;

if (existingDocRef === null || typeof existingDocRef === "undefined") {
    // --- PATH A: CREATE NEW DOCUMENT (First Version = 0) ---
    targetDoc = createItem(CONFIG.DOC_WORKSPACE_ID);
    if (targetDoc) {
        try {
            targetDoc[CONFIG.DOC_NAME_FIELD] = defaultDocName;
        } catch (e1) {}
        try {
            targetDoc[CONFIG.DOC_PROJECT_FIELD] = item;
        } catch (e2) {}
        try {
            targetDoc[CONFIG.DOC_REVISION_FIELD] = 0;
        } catch (e3) {}
    }
} else {
    // --- PATH B: DUPLICATE & REVISE EXISTING DOCUMENT ---
    if (existingDocRef && typeof existingDocRef.cloneItem === "function") {
        targetDoc = existingDocRef.cloneItem();
    } else {
        targetDoc = createItem(CONFIG.DOC_WORKSPACE_ID);
        if (targetDoc) {
            try {
                targetDoc[CONFIG.DOC_NAME_FIELD] = defaultDocName;
            } catch (e4) {}
        }
    }
    
    if (targetDoc) {
        // Link to the Project
        try {
            targetDoc[CONFIG.DOC_PROJECT_FIELD] = item;
        } catch (e5) {}

        // Link the new document to its previous version
        try {
            targetDoc[CONFIG.DOC_PREV_VERSION_FIELD] = existingDocRef;
        } catch (e6) {}

        // Increment the revision number from the previous document
        try {
            var oldRev = 0;
            if (existingDocRef[CONFIG.DOC_REVISION_FIELD] !== null && typeof existingDocRef[CONFIG.DOC_REVISION_FIELD] !== "undefined") {
                oldRev = parseInt(existingDocRef[CONFIG.DOC_REVISION_FIELD], 10);
                if (isNaN(oldRev)) {
                    oldRev = 0;
                }
            }
            targetDoc[CONFIG.DOC_REVISION_FIELD] = oldRev + 1;
        } catch (e7) {}
    }
}

// 3. Attach/Replace the link on the Master Record
if (targetDoc !== null) {
    try {
        masterRecord[CONFIG.MASTER_DOC_FIELD] = targetDoc;
    } catch (e8) {
        if (typeof masterRecord.setProperty === "function") {
            masterRecord.setProperty(CONFIG.MASTER_DOC_FIELD, targetDoc);
        }
    }
}

// 4. Automatically transition/approve the previous phase's document from Review -> Approved (Lock State)
if (CONFIG.PREV_MASTER_DOC_FIELD) {
    var prevDocRef = masterRecord[CONFIG.PREV_MASTER_DOC_FIELD] || (masterRecord.getProperty ? masterRecord.getProperty(CONFIG.PREV_MASTER_DOC_FIELD) : null);
    if (prevDocRef !== null && typeof prevDocRef !== "undefined") {
        if (typeof prevDocRef.performWorkflowTransitionByCustomID === "function") {
            try {
                prevDocRef.performWorkflowTransitionByCustomID(CONFIG.WF_TRANSITION_APPROVE, CONFIG.WF_COMMENTS);
            } catch (ePrevWf) {
                // Failsafe catch if the previous doc is already approved or not in a state to transition
            }
        }
    }
}