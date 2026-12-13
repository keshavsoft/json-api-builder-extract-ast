import { initSaveForm, postAndDisplay } from "../shared/initSaveForm.js";

initSaveForm({
    onSubmit: (formEl) => {
        const params = new URLSearchParams(new FormData(formEl));
        postAndDisplay("/api/v1/clinics/create/urlencoded", {
            body: params
        });
    }
});
