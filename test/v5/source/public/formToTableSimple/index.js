// import { Form } from "../../../docs/dist/v13/min.js";
// import { Table } from "https://keshavsoft.github.io/json-to-dom-table/dist/v21/min.js";
import initialData from "./data/data.json" with { type: "json" };
import columns from "./data/columns.json" with { type: "json" };
import formOptions from "./data/formOptions.json" with { type: "json" };

// One array is the source of truth for both the Form callback and the Table.
const appState = {
    data: [...initialData]
};

const table = new window.ks.jsonToDom.table.class.Table({
    data: appState.data,
    columns,
    options: {
    }
});

table.render({
    targetContainerId: "table-container",
    type: "simple"
});

const updateStateCount = () => {
    document.getElementById("record-count").textContent = appState.data.length;
};

const form = new window.ks.jsonToDom.form.class.Form({
    columns,
    options: formOptions,
    actions: {
        onSubmit: (businessObject) => {
            // Step 1: Form v13 supplies the values as a business object.
            const newRecord = { ...businessObject };

            // Step 2: Convert numeric form values to numbers for the table data.
            newRecord.quantity = Number(newRecord.quantity);
            newRecord.amount = Number(newRecord.amount);

            // Step 3: Add the new object to the shared application state.
            appState.data.push(newRecord);

            // Step 4: Repaint only the existing table body from the updated state.
            table.repaintBody({ data: appState.data });

            // Step 5: Show visible proof of the submitted object and updated count.
            document.getElementById("submit-result").textContent = JSON.stringify(newRecord, null, 2);
            updateStateCount();

            console.log("SUBMITTED BUSINESS OBJECT:", newRecord);
            console.log("UPDATED appState.data:", appState.data);
        },
        onCancel: () => {
            document.getElementById("submit-result").textContent = "Form reset.";
        }
    }
});

form.render({
    targetContainerId: "form-container",
    type: "simple"
});

updateStateCount();
