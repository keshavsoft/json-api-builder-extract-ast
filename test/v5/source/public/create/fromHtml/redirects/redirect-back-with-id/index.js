const resultEl = document.getElementById("submit-result");
const params = new URLSearchParams(window.location.search);

if (params.get("saved") === "1" && resultEl) {
    resultEl.textContent = `Saved! New record ID: ${params.get("id")}`;
}
