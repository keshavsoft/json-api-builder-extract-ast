const formEl = document.getElementById("clinic-form");
const resultEl = document.getElementById("submit-result");

formEl?.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
        const response = await fetch(formEl.action, {
            method: formEl.method,
            body: new FormData(formEl),
        });
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        if (resultEl) resultEl.textContent = `Saved! Server returned HTTP ${response.status} (No Content).`;
    } catch (error) {
        if (resultEl) resultEl.textContent = `Error: ${error.message}`;
    }
});

formEl?.addEventListener("reset", () => {
    if (resultEl) resultEl.textContent = "Form reset.";
});
