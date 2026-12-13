const resultEl = document.getElementById("submit-result");
const params = new URLSearchParams(window.location.search);

if (resultEl) {
    if (params.get("error")) {
        resultEl.textContent = `Validation error from server: ${params.get("error")}`;
    } else if (params.get("saved") === "1") {
        resultEl.textContent = `Saved! New record ID: ${params.get("id")}`;
    }
}
