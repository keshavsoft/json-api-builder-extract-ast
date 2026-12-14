import columns from "./data/columns.json" with { type: "json" };
import formOptions from "./data/formOptions.json" with { type: "json" };

const fetchUrl = "/api/v1/clinics/show";

async function sendPostRequest(url, payload) {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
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

            const formData = new FormData(document.forms[0]); // [0.6.5]
            const data = Object.fromEntries(formData.entries()); // [0.6.5]

            console.log(data);
            sendPostRequest(fetchUrl, data);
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