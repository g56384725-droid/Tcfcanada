import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client for Interactions API (text & structured evaluation)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for TTS and audio transcription
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const EVALUATION_SCHEMA = {
  type: 'object',
  properties: {
    overallScore: { type: 'number', description: 'Note globale sur 20 (ex: 13.5)' },
    cefrLevel: { type: 'string', description: 'Niveau CECR estime: A1, A2, B1, B2, C1 ou C2' },
    nclcLevel: { type: 'integer', description: 'Equivalence NCLC estimee de 4 a 12' },
    summary: { type: 'string', description: 'Synthese pedagogique detaillee en francais' },
    criteria: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          score: { type: 'number' },
          maxScore: { type: 'number' },
          comment: { type: 'string' },
        },
        required: ['name', 'score', 'maxScore', 'comment'],
      },
    },
    taskFeedback: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          taskNumber: { type: 'integer' },
          score: { type: 'number' },
          maxScore: { type: 'number' },
          strengths: { type: 'array', items: { type: 'string' } },
          corrections: { type: 'array', items: { type: 'string' } },
          improvedExcerpt: { type: 'string' },
        },
        required: ['taskNumber', 'score', 'maxScore', 'strengths', 'corrections', 'improvedExcerpt'],
      },
    },
  },
  required: ['overallScore', 'cefrLevel', 'nclcLevel', 'summary', 'criteria', 'taskFeedback'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Text-to-Speech endpoint for Compréhension Orale
  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Clé API Gemini non configurée sur le serveur.' });
      }
      const { text, style, voice } = req.body as { text?: string; style?: string; voice?: string };
      if (!text || typeof text !== 'string' || text.trim().length === 0) {
        return res.status(400).json({ error: 'Le texte audio est requis.' });
      }
      const selectedVoice = voice && ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(voice)
        ? voice
        : 'Kore';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: text.slice(0, 2400),
            annotations: [
              {
                type: 'speech_metadata',
                style: style || 'Voix claire, naturelle et posée en français standard ou canadien',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'fr-FR',
              voice: selectedVoice,
            },
          ],
        },
        store: false,
      });

      const audioData = interaction.output_audio?.data;
      if (!audioData) {
        return res.status(502).json({ error: 'Aucune donnée audio retournée par le modèle.' });
      }

      return res.json({
        audioBase64: audioData,
        mimeType: interaction.output_audio?.mime_type || 'audio/wav',
      });
    } catch (error) {
      console.error('TTS generation failed:', error);
      const message = error instanceof Error ? error.message : 'Erreur lors de la synthèse vocale.';
      return res.status(500).json({ error: message });
    }
  });

  // Expression Écrite evaluation endpoint
  app.post('/api/evaluate-writing', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Clé API Gemini non configurée sur le serveur.' });
      }
      const { tasks } = req.body as {
        tasks?: Array<{
          taskNumber: number;
          prompt: string;
          minWords: number;
          maxWords: number;
          responseText: string;
        }>;
      };

      if (!Array.isArray(tasks) || tasks.length === 0) {
        return res.status(400).json({ error: 'Les réponses aux tâches écrites sont requises.' });
      }

      const formattedTasks = tasks
        .map((t) => {
          const words = t.responseText.trim() ? t.responseText.trim().split(/\s+/).length : 0;
          return `--- TÂCHE ${t.taskNumber} (Consigne: ${t.minWords}-${t.maxWords} mots, Mots écrits: ${words}) ---\nConsigne: ${t.prompt}\nRéponse du candidat:\n${t.responseText || '(Aucune réponse)'}`;
        })
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          "Tu es un examinateur officiel certifié du TCF Canada (France Éducation International) pour l'épreuve d'Expression Écrite. " +
          "Évalue objectivement les 3 tâches selon la grille officielle : Adéquation à la consigne et respect du volume de mots, Cohérence et cohésion, Compétence lexicale et orthographe, Compétence grammaticale et syntaxe. " +
          "Attribue une note globale sur 20 (avec une décimale si pertinent), détermine le niveau CECR (A1 à C2) et l'équivalence NCLC officielle (4 à 12). " +
          "Fournis des corrections concrètes en français citant les phrases du candidat et une proposition d'amélioration concise pour chaque tâche.",
        input: formattedTasks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: EVALUATION_SCHEMA,
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'Réponse vide du correcteur.' });
      }

      return res.json(JSON.parse(rawJson));
    } catch (error) {
      console.error('Writing evaluation failed:', error);
      const message = error instanceof Error ? error.message : 'Erreur lors de la correction écrite.';
      return res.status(500).json({ error: message });
    }
  });

  // Audio transcription + Expression Orale evaluation endpoint
  app.post('/api/evaluate-speaking', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Clé API Gemini non configurée sur le serveur.' });
      }
      const { tasks } = req.body as {
        tasks?: Array<{
          taskNumber: number;
          title: string;
          prompt: string;
          transcript: string;
          audioBase64?: string;
          mimeType?: string;
          durationSec?: number;
        }>;
      };

      if (!Array.isArray(tasks) || tasks.length === 0) {
        return res.status(400).json({ error: 'Les enregistrements ou transcriptions orales sont requis.' });
      }

      // Transcribe any audio clip lacking a transcript using gemini-3.5-transcribe
      const enrichedTasks = await Promise.all(
        tasks.map(async (task) => {
          let finalTranscript = (task.transcript || '').trim();
          if (task.audioBase64 && (!finalTranscript || finalTranscript.length < 15)) {
            try {
              const tr = await audioAi.interactions.create({
                model: 'gemini-3.5-transcribe',
                input: [
                  {
                    type: 'audio',
                    data: task.audioBase64,
                    mime_type: task.mimeType || 'audio/webm',
                  },
                  {
                    type: 'text',
                    text: 'Transcris fidèlement en français les propos du candidat, y compris les hésitations éventuelles.',
                  },
                ],
                store: false,
              });
              if (tr.output_text?.trim()) {
                finalTranscript = tr.output_text.trim();
              }
            } catch (trErr) {
              console.warn(`Audio transcription fallback for task ${task.taskNumber}:`, trErr);
            }
          }
          return { ...task, finalTranscript };
        }),
      );

      const formattedTasks = enrichedTasks
        .map(
          (t) =>
            `--- TÂCHE ${t.taskNumber} : ${t.title} (Durée parlée: ${t.durationSec ?? 0}s) ---\nConsigne: ${t.prompt}\nTranscription du candidat:\n${t.finalTranscript || '(Aucune prise de parole enregistrée)'}`,
        )
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          "Tu es un examinateur officiel certifié du TCF Canada (France Éducation International) pour l'épreuve d'Expression Orale (Tâche 1 : Entretien dirigé, Tâche 2 : Exercice en interaction, Tâche 3 : Expression d'un point de vue). " +
          "Évalue selon la grille officielle : Capacité à communiquer et pertinence, Fluidité et prononciation/articulation, Richesse et précision lexicale, Maîtrise morphosyntaxique. " +
          "Attribue une note globale sur 20, le niveau CECR (A1 à C2) et l'équivalence NCLC (4 à 12). Donne un retour constructif et des reformulations idiomatiques naturelles en français.",
        input: formattedTasks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: EVALUATION_SCHEMA,
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'Réponse vide du correcteur oral.' });
      }

      return res.json({
        ...JSON.parse(rawJson),
        transcripts: enrichedTasks.map((t) => ({
          taskNumber: t.taskNumber,
          transcript: t.finalTranscript,
        })),
      });
    } catch (error) {
      console.error('Speaking evaluation failed:', error);
      const message = error instanceof Error ? error.message : 'Erreur lors de la correction orale.';
      return res.status(500).json({ error: message });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PrépaTCF Canada server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
