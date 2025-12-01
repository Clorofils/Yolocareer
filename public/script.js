const form = document.getElementById("questionnaire-form");
const resultContainer = document.getElementById("result-container");
const loader = document.getElementById("loader");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(form);
  const payload = {
    serie: formData.get("serie") || "",
    terminale: formData.get("terminale") || "",
    notes: formData.get("notes") || "",
    reussi: formData.get("reussi") || "",
    diffi: formData.get("diffi") || "",
    mbti: formData.get("mbti") || "" ,
    ressemble: formData.get("ressemble") || "",
    parlepas: formData.get("parlepas") || "",
    activités: formData.get("activités") || "",
    passion: formData.get("passion") || "",
    motiv: formData.get("motiv") || "",
    evit: formData.get("evit") || "",
    env: formData.get("env") || "",
    rapport: formData.get("rapport") || "",
    pref: formData.get("pref") || "",
    stress: formData.get("stress") || "",
    idées: formData.get("idées") || "",
    raisons: formData.get("raisons") || "",
    reco: formData.get("reco") || "",
    geo: formData.get("geo") || "",
    duree: formData.get("duree") || "",
    type: formData.get("type") || "",
    alter: formData.get("alter") || "",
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
