// 1. Define the Specs matrix rows (Item Details Field IDs)
var specMatrix = [
    { specName: 'Spec A', min: item.SPEC_A_MIN, nom: item.SPEC_A_NOM, max: item.SPEC_A_MAX },
    { specName: 'Spec B', min: item.SPEC_B_MIN, nom: item.SPEC_B_NOM, max: item.SPEC_B_MAX },
    { specName: 'Spec C', min: item.SPEC_C_MIN, nom: item.SPEC_C_NOM, max: item.SPEC_C_MAX },
    { specName: 'Spec D', min: item.SPEC_D_MIN, nom: item.SPEC_D_NOM, max: item.SPEC_D_MAX },
    { specName: 'Spec E', min: item.SPEC_E_MIN, nom: item.SPEC_E_NOM, max: item.SPEC_E_MAX }
];

function hasValue(val) {
    return val !== null && val !== undefined && String(val).trim() !== '';
}

// 2. Index existing Grid rows by SPEC_NAME so manual rows stay untouched
var existingByName = {};
for (var j = 0; j < item.grid.length; j++) {
    var gridRow = item.grid[j];
    // Replace SPEC_NAME with your Grid tab Field ID for "Spec Name"
    var currentName = gridRow.SPEC_NAME;
    if (hasValue(currentName)) {
        existingByName[String(currentName).trim()] = gridRow;
    }
}

// 3. Sync matrix rows into the Grid tab
for (var i = 0; i < specMatrix.length; i++) {
    var row = specMatrix[i];
    var rowHasAnyValue = hasValue(row.min) || hasValue(row.nom) || hasValue(row.max);
    var existingRow = existingByName[row.specName] || null;

    // Skip empty matrix rows that haven't been added to the Grid yet
    if (!rowHasAnyValue && !existingRow) {
        continue;
    }

    // If all three integer cells are cleared on a previously synced row, clear its Grid values
    if (!rowHasAnyValue && existingRow) {
        existingRow.SPEC_MIN = null; // Replace with Grid tab "Spec Min" Field ID
        existingRow.SPEC_NOM = null; // Replace with Grid tab "Spec Nom" Field ID
        existingRow.SPEC_MAX = null; // Replace with Grid tab "Spec Max" Field ID
        continue;
    }

    var targetRow = existingRow;
    if (!targetRow) {
        targetRow = item.grid.addRow();
    }

    if (targetRow) {
        // Replace SPEC_NAME, SPEC_MIN, SPEC_NOM, SPEC_MAX with your exact Grid tab Field IDs
        targetRow.SPEC_NAME = row.specName;
        targetRow.SPEC_MIN  = hasValue(row.min) ? Number(row.min) : null;
        targetRow.SPEC_NOM  = hasValue(row.nom) ? Number(row.nom) : null;
        targetRow.SPEC_MAX  = hasValue(row.max) ? Number(row.max) : null;
    }
}