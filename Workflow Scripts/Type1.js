// ==========================================
// CONFIGURATION PARAMETERS
// ==========================================
var CONFIG = {
    // Workspace IDs (Verify exact Workspace ID in System Configuration -> Workspaces)
    DOC_WORKSPACE_ID: "WS_DESIGN_DOCUMENTS_QP1",    // Target Document Workspace ID
    MASTER_WORKSPACE_ID: "WS_MASTER_RECORDS_QP1",   // Master Record Workspace ID

    // Master Record Field ID (where the Doc gets attached)
    MASTER_DOC_FIELD: "PHASE_A_DOCUMENT",           // Picklist field on Master Record

    // Document Workspace Field IDs
    DOC_NAME_FIELD: "DOCUMENT_NAME",                // Document Name field
    DOC_PROJECT_FIELD: "PROJECT",                   // Picklist field on Doc pointing back to Project
    DOC_REVISION_FIELD: "DOCUMENT_REVISION",        // Integer field for document revision
    DOC_PREV_VERSION_FIELD: "PREVIOUS_VERSION",     // Field on Document pointing to its previous version
    
    // Character Limit & Stage Naming
    DOC_NAME_CHAR_LIMIT: 127,
    STAGE_NAME: "Phase A"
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

// 2. Safely check if the Master Record actually has a valid, persisted Document linked
var rawDocRef = null;
try {
    rawDocRef = masterRecord[CONFIG.MASTER_DOC_FIELD];
} catch (eRef) {}

var existingDocRef = null;
if (rawDocRef !== null && typeof rawDocRef !== "undefined") {
    // Verify it is a real persisted item and not an empty Java picklist wrapper
    try {
        if (rawDocRef.master && rawDocRef.master.dmsID) {
            existingDocRef = rawDocRef;
        } else if (rawDocRef.descriptor && String(rawDocRef.descriptor).trim() !== "") {
            existingDocRef = rawDocRef;
        }
    } catch (eCheck) {}
}

var targetDoc = null;

// Extract the precise name/title fields from the Master Record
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

// Construct default document name and enforce character limit
var rawDocName = masterName + " - " + CONFIG.STAGE_NAME + " Doc";
var defaultDocName = rawDocName.length > CONFIG.DOC_NAME_CHAR_LIMIT ? rawDocName.substring(0, CONFIG.DOC_NAME_CHAR_LIMIT) : rawDocName;

if (existingDocRef === null) {
    // --- PATH A: CREATE NEW DOCUMENT (First Version = 0) ---
    try {
        targetDoc = createItem(CONFIG.DOC_WORKSPACE_ID);
    } catch (eCreate) {
        throw "createItem failed for Workspace ID '" + CONFIG.DOC_WORKSPACE_ID + "'. Verify the exact Workspace ID string. Details: " + eCreate;
    }

    if (targetDoc) {
        try { targetDoc[CONFIG.DOC_NAME_FIELD] = defaultDocName; } catch (e1) {}
        try { targetDoc[CONFIG.DOC_PROJECT_FIELD] = item; } catch (e2) {}
        try { targetDoc[CONFIG.DOC_REVISION_FIELD] = 0; } catch (e3) {}
    }
} else {
    // --- PATH B: DUPLICATE & REVISE EXISTING DOCUMENT ---
    try {
        if (typeof existingDocRef.cloneItem === "function") {
            targetDoc = existingDocRef.cloneItem();
        } else {
            targetDoc = createItem(CONFIG.DOC_WORKSPACE_ID);
        }
    } catch (eClone) {
        throw "Failed to clone or create revised document: " + eClone;
    }
    
    if (targetDoc) {
        // Dynamically copy custom fields using safe property key inspection (avoids Java proxy getters)
        try {
            var keys = Object.keys(existingDocRef);
            for (var k = 0; k < keys.length; k++) {
                var prop = keys[k];
                // Only copy uppercase field IDs (standard Fusion Manage custom field convention)
                if (prop === prop.toUpperCase() && prop !== CONFIG.DOC_NAME_FIELD && prop !== CONFIG.DOC_PROJECT_FIELD && prop !== CONFIG.DOC_REVISION_FIELD && prop !== CONFIG.DOC_PREV_VERSION_FIELD) {
                    try {
                        if (typeof existingDocRef[prop] !== "function" && targetDoc[prop] !== undefined) {
                            targetDoc[prop] = existingDocRef[prop];
                        }
                    } catch (eCopy) {}
                }
            }
        } catch (eKeys) {}

        // Apply script-controlled overrides
        try { targetDoc[CONFIG.DOC_NAME_FIELD] = defaultDocName; } catch (e4) {}
        try { targetDoc[CONFIG.DOC_PROJECT_FIELD] = item; } catch (e5) {}
        try { targetDoc[CONFIG.DOC_PREV_VERSION_FIELD] = existingDocRef; } catch (e6) {}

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