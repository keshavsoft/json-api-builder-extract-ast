import columns from "../v2/data/columns.json" with { type: "json" };
import formOptions from "../v2/data/formOptions.json" with { type: "json" };

function setResultText(text) {
    const el = document.getElementById("submit-result");
    if (el) el.textContent = text;
}

export async function postAndDisplay(url, fetchInit) {
    try {
        const response = await fetch(url, { method: "POST", ...fetchInit });
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const result = await response.json();
        console.log("Success:", result);
        setResultText(JSON.stringify(result, null, 2));
        return result;
    } catch (error) {
        console.error("Request failed:", error);
        setResultText(`Error: ${error.message}`);
    }
}

export function initSaveForm({ onSubmit, onRendered }) {
    const form = new window.ks.jsonToDom.form.class.Form({
        columns,
        options: formOptions,
        actions: {
            onSubmit: () => onSubmit(document.forms[0]),
            onCancel: () => setResultText("Form reset.")
        }
    });

    form.render({
        targetContainerId: "form-container",
        type: "simple"
    });

    if (onRendered) {
        onRendered(document.forms[0], setResultText);
    }
}
