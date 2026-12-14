const formEl = document.getElementById("clinic-form");
const resultEl = document.getElementById("submit-result");

const params = new URLSearchParams(window.location.search);
if (params.get("saved") === "1" && resultEl) {
    resultEl.textContent = "Saved via native HTML form POST and redirected back.";
}

formEl?.addEventListener("reset", () => {
    if (resultEl) resultEl.textContent = "Form reset.";
});
