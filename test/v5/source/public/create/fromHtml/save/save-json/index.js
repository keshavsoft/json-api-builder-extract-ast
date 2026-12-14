const formEl = document.getElementById("clinic-form");
const resultEl = document.getElementById("submit-result");

formEl?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(formEl).entries());

    try {
        const response = await fetch(formEl.action, {
            method: formEl.method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const result = await response.json();
        console.log("Success:", result);
        if (resultEl) resultEl.textContent = JSON.stringify(result, null, 2);
    } catch (error) {
        console.error("Request failed:", error);
        if (resultEl) resultEl.textContent = `Error: ${error.message}`;
    }
});

formEl?.addEventListener("reset", () => {
    if (resultEl) resultEl.textContent = "Form reset.";
});
