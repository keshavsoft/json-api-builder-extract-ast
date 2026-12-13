import columns from "./data/columns.json" with { type: "json" };
import formOptions from "./data/formOptions.json" with { type: "json" };

const GET_URL = "/api/v1/clinics/show";
const SAVE_URL = "/api/v1/clinics/create/json";

const resultEl = document.getElementById("submit-result");
const countEl = document.getElementById("record-count");

const tableColumns = [
    ...columns,
    {
        key: "id",
        field: "id",
        columnName: "id",
        label: "id",
        type: "text"
    }
];

function updateCount(rows) {
    if (countEl) countEl.textContent = String(rows.length);
}

function setResult(text) {
    if (resultEl) resultEl.textContent = text;
}

async function fetchServerRows() {
    const response = await fetch(GET_URL);
    if (!response.ok) {
        throw new Error(`GET failed! Status: ${response.status}`);
    }
    return await response.json();
}

async function saveToServer(payload) {
    const response = await fetch(SAVE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    if (!response.ok) {
        throw new Error(`POST failed! Status: ${response.status}`);
    }
    return await response.json();
}

const start = async () => {
    try {
        const initialRows = await fetchServerRows();

        const table = new window.ks.jsonToDom.table.class.Table({
            data: initialRows,
            columns: tableColumns,
            options: { serial: true }
        });

        table.render({
            targetContainerId: "table-container",
            type: "simple"
        });

        updateCount(initialRows);

        const form = new window.ks.jsonToDom.form.class.Form({
            columns,
            options: formOptions,
            actions: {
                onSubmit: async () => {
                    try {
                        const formEl = document.forms[0];
                        const payload = Object.fromEntries(new FormData(formEl).entries());

                        const savedRecord = await saveToServer(payload);
                        const latestRows = await fetchServerRows();

                        table.repaintBody({ data: latestRows });
                        updateCount(latestRows);
                        setResult(JSON.stringify(savedRecord, null, 2));
                        formEl.reset();
                    } catch (error) {
                        console.error("Save/refresh failed:", error);
                        setResult(`Error: ${error.message}`);
                    }
                },
                onCancel: () => {
                    setResult("Form reset.");
                }
            }
        });

        form.render({
            targetContainerId: "form-container",
            type: "simple"
        });
    } catch (error) {
        console.error("Initialization failed:", error);
        setResult(`Error: ${error.message}`);
    }
};

start();
