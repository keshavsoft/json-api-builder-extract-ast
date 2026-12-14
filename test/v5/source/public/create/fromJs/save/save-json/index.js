import { initSaveForm, postAndDisplay } from "../shared/initSaveForm.js";

initSaveForm({
    onSubmit: (formEl) => {
        const payload = Object.fromEntries(new FormData(formEl).entries());
        postAndDisplay("/api/v1/clinics/create/json", {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
    }
});
