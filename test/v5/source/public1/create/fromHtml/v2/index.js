import columns from "./data/columns.json" with { type: "json" };
import formOptions from "./data/formOptions.json" with { type: "json" };

const fetchUrl = "/api/v1/clinics/form";

async function sendFormPostRequest(url, formElement) {
    try {
        const formData = new FormData(formElement);
        const response = await fetch(url, {
            method: 'POST',
            body: formData,
        });

        // fetch() does not throw on HTTP errors (like 404 or 500), so check response.ok
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();
        console.log('Success:', result);
        return result;
    } catch (error) {
        console.error('Request failed:', error);
    }
};

const form = new window.ks.jsonToDom.form.class.Form({
    columns,
    options: formOptions,
    actions: {
        onSubmit: (businessObject) => {
            console.log("businessObject : ", businessObject);
            sendFormPostRequest(fetchUrl, document.forms[0]);
        },
        onCancel: () => {
            const resultEl = document.getElementById("submit-result");
            if (resultEl) resultEl.textContent = "Form reset.";
        }
    }
});

form.render({
    targetContainerId: "form-container",
    type: "simple"
});