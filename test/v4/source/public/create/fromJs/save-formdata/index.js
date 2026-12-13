import { initSaveForm, postAndDisplay } from "../shared/initSaveForm.js";

initSaveForm({
    onSubmit: (formEl) => {
        postAndDisplay("/api/v1/clinics/save/formdata", {
            body: new FormData(formEl)
        });
    }
});
