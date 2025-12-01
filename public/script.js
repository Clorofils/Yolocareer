const form = document.getElementById("questionnaire-form");
const resultContainer = document.getElementById("result-container");
const loader = document.getElementById("loader");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(form);
  const payload = {
    prenom: formData.get("prenom") || "",
    classeActuelle: formData.get("classeActuelle") || "",
    pays: formData.get("pays") || "",
    matieresPreferees: formData.get("matieresPreferees") || "",
    matieresDifficiles: formData.get("matieresDifficiles") || "",
    ideesMetiers: formData.get("ideesMetiers") || "",
    typeEtudes: formData.get("typeEtudes") || "",
    contraintes: formData.get("contraintes") || "",
    email: formData.get("email") || ""
  };

  resultContainer.classList.add("hidden");
  resultContainer.textContent = "";
  loader.classList.remove("hidden");
  submitBtn.disabled = true;

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Erreur de génération");
    }

    resultContainer.textContent = data.result;
    resultContainer.classList.remove("hidden");
  } catch (err) {
    console.error(err);
    resultContainer.textContent =
      "Une erreur s'est produite pendant la génération de la réponse. Réessaie plus tard.";
    resultContainer.classList.remove("hidden");
  } finally {
    loader.classList.add("hidden");
    submitBtn.disabled = false;
  }
});
