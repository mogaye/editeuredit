import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/ai/generate", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "La clé API Gemini n'est pas configurée sur le serveur. Vérifiez vos paramètres Secrets.",
      });
    }

    const {
      mode,
      bookTitle,
      subject,
      gradeLevel,
      pageTitle,
      templateId,
      widgetType,
      exerciseType,
      difficulty,
      sourceText,
      prompt,
      targetLanguage,
    } = req.body ?? {};

    const effectivePrompt =
      typeof prompt === "string" && prompt.trim()
        ? prompt.trim()
        : typeof sourceText === "string" && sourceText.trim()
        ? sourceText.trim()
        : "";

    if (!effectivePrompt) {
      return res.status(400).json({
        error: "Veuillez saisir une consigne ou sélectionner un texte.",
      });
    }

    const contextHeader = `Manuel : "${bookTitle || "Manuel scolaire"}" | Matière : ${
      subject || "Général"
    } | Niveau : ${gradeLevel || "CM2"} | Page : ${pageTitle || "Page"} (${
      templateId || "course"
    })`;

    try {
      // 1. Générer un chapitre complet (4 pages structurées)
      if (mode === "chapter") {
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nCrée un chapitre complet de manuel scolaire sur le thème : ${effectivePrompt}.\nProduis exactement 4 pages dans l'ordre : 1) chapter_opener (ouverture), 2) course (leçon complète avec définition, exemple et à retenir), 3) exercises (exercices progressifs), 4) answers (corrigés).`,
          config: {
            systemInstruction:
              "Tu es un auteur pédagogique francophone expert. Génère un chapitre cohérent, rigoureux et parfaitement adapté au niveau indiqué.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                chapterTitle: { type: Type.STRING },
                pages: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      templateId: { type: Type.STRING },
                      title: { type: Type.STRING },
                      widgets: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            type: { type: Type.STRING },
                            placement: { type: Type.STRING },
                            tone: { type: Type.STRING },
                            badge: { type: Type.STRING },
                            title: { type: Type.STRING },
                            content: { type: Type.STRING },
                            items: { type: Type.ARRAY, items: { type: Type.STRING } },
                          },
                          required: ["type", "title", "content"],
                        },
                      },
                    },
                    required: ["templateId", "title", "widgets"],
                  },
                },
              },
              required: ["chapterTitle", "pages"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 2. Générer un exercice ciblé (exercice, QCM, Vrai/Faux, Texte à trous, Relier)
      if (mode === "exercise") {
        const targetExType = exerciseType || "exercise";
        const diffNum = Number(difficulty) || 2;
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nGénère un exercice pédagogique de type "${targetExType}" (difficulté ${diffNum}/3) sur : ${effectivePrompt}.\n- Si quiz_qcm : remplis qcmChoices (4 choix dont 1 seul correct:true).\n- Si true_false : remplis tfItems (3 affirmations avec answer boolean).\n- Si fill_blanks : mets les mots manquants entre crochets [mot] dans content et liste-les dans items.\n- Si matching : remplis matchingPairs (3 paires left/right).\n- Sinon : remplis content et items (questions).`,
          config: {
            systemInstruction:
              "Tu es un professeur créant des exercices clairs et gradués adaptés au niveau de la classe.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                tone: { type: Type.STRING },
                badge: { type: Type.STRING },
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                items: { type: Type.ARRAY, items: { type: Type.STRING } },
                qcmChoices: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      correct: { type: Type.BOOLEAN },
                    },
                    required: ["label", "correct"],
                  },
                },
                tfItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      statement: { type: Type.STRING },
                      answer: { type: Type.BOOLEAN },
                    },
                    required: ["statement", "answer"],
                  },
                },
                matchingPairs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      left: { type: Type.STRING },
                      right: { type: Type.STRING },
                    },
                    required: ["left", "right"],
                  },
                },
              },
              required: ["title", "content"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 3. Simplifier le texte pour le niveau
      if (mode === "simplify") {
        const textToSimplify =
          typeof sourceText === "string" && sourceText.trim()
            ? sourceText.trim()
            : effectivePrompt;
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nReformule et simplifie ce texte pour qu'il soit parfaitement clair et compréhensible par un élève de niveau "${gradeLevel || "CM2"}" sans perdre la rigueur pédagogique :\n\n${textToSimplify}`,
          config: {
            systemInstruction:
              "Tu adaptes la longueur des phrases et le vocabulaire au niveau scolaire ciblé.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                simplifiedText: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ["simplifiedText", "explanation"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 4. Créer une illustration pédagogique vectorielle (SVG propre)
      if (mode === "illustration") {
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nCrée une illustration pédagogique SVG propre et lisible (viewBox="0 0 420 260", fond clair #ffffff ou #f8fafc, formes géométriques nettes, légendes courtes en français) illustrant : ${effectivePrompt}. Ne mets aucun script ni élément externe.`,
          config: {
            systemInstruction:
              "Tu génères du code SVG vectoriel éducatif propre, contrasté, lisible et valide XML.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                caption: { type: Type.STRING },
                svgCode: {
                  type: Type.STRING,
                  description: 'Code XML complet commençant par <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 260">',
                },
              },
              required: ["title", "caption", "svgCode"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 5. Vérifier que le vocabulaire est adapté au niveau
      if (mode === "verify_vocab") {
        const textToCheck =
          typeof sourceText === "string" && sourceText.trim()
            ? sourceText.trim()
            : effectivePrompt;
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nAnalyse ce texte de manuel scolaire pour vérifier si le vocabulaire est adapté à un élève de niveau "${gradeLevel || "CM2"}". Liste les mots difficiles avec une alternative plus simple.\n\n${textToCheck}`,
          config: {
            systemInstruction:
              "Tu es conseiller pédagogique spécialisé en lisibilité et maîtrise de la langue.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                adapted: { type: Type.BOOLEAN },
                summary: { type: Type.STRING },
                complexWords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      simpler: { type: Type.STRING },
                    },
                    required: ["word", "simpler"],
                  },
                },
                suggestedRewrite: { type: Type.STRING },
              },
              required: ["adapted", "summary", "complexWords"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 5b. Correcteur d'orthographe et typographie approfondi
      if (mode === "spellcheck") {
        const textToCheck =
          typeof sourceText === "string" && sourceText.trim()
            ? sourceText.trim()
            : effectivePrompt;
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nRelis attentivement ce texte de manuel scolaire en français (orthographe, grammaire, ponctuation, accords). Donne un résumé clair des corrections proposées :\n\n${textToCheck}`,
          config: {
            systemInstruction:
              "Tu es correcteur éditorial francophone expert pour les manuels scolaires.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                corrections: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["summary"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 5c. Traduction pédagogique
      if (mode === "translate") {
        const textToTranslate =
          typeof sourceText === "string" && sourceText.trim()
            ? sourceText.trim()
            : effectivePrompt;
        const lang = typeof targetLanguage === "string" && targetLanguage.trim()
          ? targetLanguage.trim()
          : "Anglais";
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nTraduis fidèlement ce texte pédagogique en ${lang} en conservant la clarté scolaire :\n\n${textToTranslate}`,
          config: {
            systemInstruction:
              "Tu es traducteur spécialisé en ouvrages scolaires et pédagogiques.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                translatedText: { type: Type.STRING },
              },
              required: ["translatedText"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 5d. Plan complet de livre / création structurée par IA
      if (mode === "book_outline") {
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nCrée le plan complet et les premiers chapitres d'un manuel scolaire ou ouvrage pédagogique sur : ${effectivePrompt}.\nGénère un titre, un sous-titre et 4 chapitres structurés contenant chacun un titre, une synthèse de cours, un point clé "À retenir" et un exercice d'application.`,
          config: {
            systemInstruction:
              "Tu es directeur de collection éditoriale francophone. Produis un plan complet de manuel structuré, rigoureux et directement exploitable.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                chapters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      chapterTitle: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      keyTakeaway: { type: Type.STRING },
                      exercisePrompt: { type: Type.STRING },
                    },
                    required: ["chapterTitle", "summary", "keyTakeaway", "exercisePrompt"],
                  },
                },
              },
              required: ["title", "subtitle", "chapters"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 5e. Résumé / Fiche de révision / Reformulation / Cohérence
      if (mode === "summary" || mode === "reformulate" || mode === "revision_sheet" || mode === "coherence") {
        const textSource =
          typeof sourceText === "string" && sourceText.trim()
            ? sourceText.trim()
            : effectivePrompt;
        const directiveMap: Record<string, string> = {
          summary: "Rédige un résumé structuré et synthétique en 3 à 5 points clés.",
          reformulate: "Reformule ce contenu dans un style pédagogique plus clair, fluide et engageant sans perdre aucune notion.",
          revision_sheet: "Transforme ce contenu en fiche de révision complète (Définitions clés, Méthode, Piège à éviter).",
          coherence: "Analyse la cohérence pédagogique, la progression et la clarté du texte/manuel fourni, et liste des recommandations précises.",
        };
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\n${directiveMap[mode]}\n\nContenu :\n${textSource}`,
          config: {
            systemInstruction:
              "Tu es auteur et conseiller éditorial scolaire francophone.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                text: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["title", "text"],
            },
          },
        });
        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 6. Mode Page complète
      if (mode === "page") {
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `${contextHeader}\n\nGénère le contenu complet d'une page de manuel scolaire structurée (modèle "${
            templateId || "course"
          }") sur le thème : ${effectivePrompt}.\nProduis 3 à 4 widgets variés et adaptés.`,
          config: {
            systemInstruction:
              "Tu es un auteur et maquettiste pédagogique francophone. Génère des pages de manuels scolaires structurées en blocs clairs, adaptés au niveau scolaire indiqué.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                runningHeaderLeft: { type: Type.STRING },
                widgets: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING },
                      placement: { type: Type.STRING },
                      tone: { type: Type.STRING },
                      badge: { type: Type.STRING },
                      title: { type: Type.STRING },
                      content: { type: Type.STRING },
                      author: { type: Type.STRING },
                      items: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ["type", "placement", "tone", "title", "content"],
                  },
                },
              },
              required: ["title", "widgets"],
            },
          },
        });

        const raw = (response.text ?? "{}").trim();
        return res.json({ result: JSON.parse(raw) });
      }

      // 7. Mode Élément unique
      const targetWidgetType = widgetType || "paragraph";
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `${contextHeader}\n\nGénère un élément pédagogique de type "${targetWidgetType}" en français sur le sujet : ${effectivePrompt}`,
        config: {
          systemInstruction:
            "Tu es un auteur pédagogique francophone. Produis un bloc concis, rigoureux et directement prêt pour la mise en page d'un manuel scolaire.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              placement: { type: Type.STRING },
              tone: { type: Type.STRING },
              badge: { type: Type.STRING },
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              author: { type: Type.STRING },
              items: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["title", "content"],
          },
        },
      });

      const raw = (response.text ?? "{}").trim();
      return res.json({ result: JSON.parse(raw) });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Erreur lors de la génération.";
      console.error("AI generation error:", message);
      return res.status(502).json({
        error: `Impossible de générer le contenu avec Gemini : ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Atelier Manuel server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
