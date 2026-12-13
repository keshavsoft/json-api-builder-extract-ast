import { initSaveForm } from "../shared/initSaveForm.js";

initSaveForm({
    onSubmit: (formEl) => {
        formEl.submit();
    },
    onRendered: (formEl, setResultText) => {
        formEl.action = "/api/v1/clinics/create/native";
        formEl.method = "POST";

        const params = new URLSearchParams(window.location.search);
        if (params.get("saved") === "1") {
            setResultText("Saved via native HTML form POST and redirected back.");
        }
    }
});
