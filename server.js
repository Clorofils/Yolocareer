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
const HF_MODEL_ID =
  process.env.HF_MODEL_ID || "HuggingFaceTB/SmolLM3-3B:hf-inference";

if (!HF_API_KEY) {
  console.error("❌ HF_API_KEY manquant dans .env");
  process.exit(1);
}

// Route API qui reçoit les réponses du questionnaire
app.post("/api/generate", async (req, res) => {
  try {
    const {
      serie,
      terminale,
      notes,
      reussi,
      diffi,
      mbti,
      ressemble,
      parlepas,
      activités,
      passion,
      motiv,
      evit,
      env,
      rapport,
      pref,
      stress,
      idées,
      raisons,
      reco,
      geo,
      duree,
      type,
      alter,
      contraintes
      
      
    } = req.body;

    // 1) Construire un message pour le modèle de chat
    const userPrompt = `
Tu es un conseiller d'orientation scolaire francophone.
Tu dois aider un élève à réfléchir à son orientation de manière claire, bienveillante et réaliste.

Informations sur l'élève :
- Série / Spécialités suivies en première : ${serie || "Non communiqué"}
- Spécialité(s) gardée(s) en terminale : ${terminale || "Non précisé"}
- Notes approximatives / niveau dans ces spécialités : ${notes || "Non précisé"}
- Matières où je réussis le mieux : ${reussi || "Non précisé"}
- Matières où j’ai le plus de difficultés : ${diffi || "Non précisé"}
- Type MBTI indiqué par l'élève : ${mbti || "Non précisé"}
- Ce qui me ressemble dans ce type : ${ressemble || "Non précisé"}
- Ce qui ne me parle pas : ${parlepas || "Non précisé"}
- Activités ou domaines qui m’intéressent : ${activités || "Non précisé"}
- Mes passions / hobbies : ${passion || "Non précisé"}
- Ce qui me motive le plus dans une activité : ${motiv || "Non précisé"}
- Activités que je veux éviter : ${evit || "Non précisé"}
- Environnements qui me conviennent mal : ${env || "Non précisé"}
- Mon rapport au travail : ${rapport || "Non précisé"}
- Préférence : ${pref || "Non précisé"}
- Stress : ${stress || "Non précisé"}
- Idées d’orientation que j’ai déjà envisagées : ${idées || "Non précisé"}
- Raisons de ces idées : ${raisons || "Non précisé"}
- On m’a recommandé : ${reco || "Non précisé"}
- Préférence géographique : ${geo || "Non précisé"}
- Durée d’études envisagée : ${duree || "Non précisé"}
- Type d’études : ${type || "Non précisé"}
- Besoin ou envie d’alternance : ${alter || "Non précisé"}
- Contraintes particulières : ${contraintes || "Non précisé"}



Consignes IMPORTANTES :
1. Réponds en français, avec un ton rassurant, positif et réaliste. Tu peux tutoyer l'élève. Il ne donnera pas son prénom, parle lui donc de manière neutre sasn vouloir le nommer.
2. Tu donnes des pistes d'orientation, des idées de filières et de métiers, mais tu rappelles que :
   - il faut vérifier les informations exactes (durée d'études, prérequis) auprès de sources officielles
   - il est utile de discuter avec un vrai conseiller d’orientation ou un adulte de confiance.
3. Donne une réponse structurée avec des titres, des listes à puces : 
    1. Analyse mon profil scolaire + personnalité (MBTI)
    2. Identifie mes forces et limites
    3. Propose plusieurs types d’orientation adaptés
    4. Donne les formations Parcoursup exactes correspondant à ces axes
    5. Présente des exemples de métiers pour chaque filière
    6. Conseille moi sur ma stratégie Parcoursup (vœux, sous-vœux, diversité, sécurisation…)
4. N'invente pas de diplômes fantaisistes. Reste général si tu n'es pas sûr.
5. Ne donne pas de conseils médicaux ou psychologiques, propose plutôt de consulter un professionnel en cas de difficulté.
6. Ne dis pas que tu es une IA dans ta réponse (la page web le précise déjà séparément).
`;

    // 2) Appel à l’API Hugging Face Router au format "chat completions"
    const apiUrl = "https://router.huggingface.co/v1/chat/completions";

    const response = await axios.post(
      apiUrl,
      {
        model: HF_MODEL_ID,
        messages: [
          {
            role: "system",
            content:
              "Tu es un conseiller d’orientation scolaire expérimenté et bienveillant. Tu t'adresses à un lycéen, avec des explications simples et concrètes."
          },
          {
            role: "user",
            content: userPrompt
          }
        ],
        max_tokens: 800,
        temperature: 0.7,
        top_p: 0.9
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 60000 // 60 secondes
      }
    );

    const data = response.data;

    // Le format retourné ressemble à celui d'OpenAI :
    // { choices: [ { message: { content: "..." } } ], ... }
    let generatedText = "Aucune réponse générée.";
    if (
      data &&
      Array.isArray(data.choices) &&
      data.choices.length > 0 &&
      data.choices[0].message &&
      data.choices[0].message.content
    ) {
      generatedText = data.choices[0].message.content.trim();
    } else {
      console.error("Réponse inattendue de Hugging Face :", data);
      return res.status(500).json({
        success: false,
        error: "Format de réponse inattendu depuis Hugging Face."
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
