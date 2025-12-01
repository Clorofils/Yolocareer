require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Servir le frontend statique (les fichiers dans le dossier "public")
app.use(express.static(path.join(__dirname, "public")));

// Config IA
const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL_ID = process.env.HF_MODEL_ID || "meta-llama/Meta-Llama-3-8B-Instruct";

if (!HF_API_KEY) {
  console.error("❌ HF_API_KEY manquant dans .env");
  process.exit(1);
}

// Route API qui reçoit les réponses du questionnaire
app.post("/api/generate", async (req, res) => {
  try {
    const {
      prenom,
      classeActuelle,
      matieresPreferees,
      matieresDifficiles,
      ideesMetiers,
      typeEtudes,
      contraintes,
      pays,
      email
    } = req.body;

    // 1) Construire un prompt clair pour l’IA spécialisé en orientation scolaire
    const prompt = `
Tu es un conseiller d'orientation scolaire francophone.
Tu dois aider un élève à réfléchir à son orientation de manière claire, bienveillante et réaliste.

Informations sur l'élève :
- Prénom (peut être vide) : ${prenom || "Non communiqué"}
- Classe actuelle / niveau : ${classeActuelle || "Non précisé"}
- Matières qu'il/elle aime bien : ${matieresPreferees || "Non précisé"}
- Matières qu'il/elle trouve difficiles : ${matieresDifficiles || "Non précisé"}
- Idées de métiers ou domaines qui l'intéressent : ${ideesMetiers || "Non précisé"}
- Type d'études envisagées (courtes, longues, apprentissage, etc.) : ${typeEtudes || "Non précisé"}
- Contraintes particulières (géographiques, financières, santé, etc.) : ${contraintes || "Non précisé"}
- Pays / système scolaire : ${pays || "Non précisé"}
- Email (ne pas utiliser, ne pas afficher) : ${email || "Non communiqué"}

Consignes IMPORTANTES :
1. Réponds en français, avec un ton rassurant, positif et réaliste.
2. Tu donnes des pistes d'orientation, des idées de filières et de métiers, mais tu rappelles que :
   - il faut vérifier les informations exactes (durée d'études, prérequis) auprès de sources officielles
   - il est utile de discuter avec un vrai conseiller d'orientation ou un adulte de confiance.
3. Donne une réponse structurée avec des titres, des listes à puces,
   et un plan d'action concret en 3 à 6 étapes maximum.
4. N'invente pas de diplômes fantaisistes. Reste général si tu n'es pas sûr.
5. Ne donne pas de conseils médicaux ou psychologiques, propose plutôt de consulter un professionnel en cas de difficulté.
6. Ne dis pas que tu es une IA dans ta réponse (la page web le précise déjà séparément).
`;

    // 2) Appel à l’API Inference de Hugging Face
    const apiUrl = `https://api-inference.huggingface.co/models/${HF_MODEL_ID}`;

    const response = await axios.post(
      apiUrl,
      {
        inputs: prompt,
        parameters: {
          max_new_tokens: 512,
          temperature: 0.7,
          top_p: 0.9
        }
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 60000 // 60s
      }
    );

    const data = response.data;

    let generatedText = "Aucune réponse générée.";
    if (Array.isArray(data) && data.length > 0 && data[0].generated_text) {
      generatedText = data[0].generated_text;
      if (generatedText.startsWith(prompt)) {
        generatedText = generatedText.slice(prompt.length).trim();
      }
    } else if (data.error) {
      console.error("Erreur Hugging Face :", data.error);
      return res.status(500).json({
        error: "Erreur de génération côté modèle Hugging Face.",
        details: data.error
      });
    }

    return res.json({
      success: true,
      result: generatedText
    });
  } catch (err) {
    console.error("Erreur /api/generate :", err.response?.data || err.message);
    return res.status(500).json({
      success: false,
      error: "Erreur interne lors de la génération.",
      details: err.response?.data || err.message
    });
  }
});

// Démarrer le serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});
