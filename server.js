import express from "express";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT || 3000);
const APP_ORIGIN = process.env.APP_ORIGIN;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const AITANA_ACCESS_TOKEN = process.env.AITANA_ACCESS_TOKEN;

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

const sessionLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Demasiadas solicitudes. Intenta de nuevo más tarde." }
});

function safeTokenMatch(provided, expected) {
  if (typeof provided !== "string" || typeof expected !== "string") return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

app.use(express.static(path.join(__dirname, "public"), {
  etag: true,
  maxAge: "5m"
}));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "aitana-ai-realtime" });
});

app.post("/api/realtime/client-secret", sessionLimiter, async (req, res) => {
  res.set("Cache-Control", "no-store");

  if (!OPENAI_API_KEY || !AITANA_ACCESS_TOKEN || !APP_ORIGIN) {
    return res.status(503).json({
      error: "El servidor aún no está configurado. Revisa las variables de entorno."
    });
  }

  if (req.get("origin") !== APP_ORIGIN) {
    return res.status(403).json({ error: "Origen no autorizado." });
  }

  const authorization = req.get("authorization") || "";
  const providedToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!safeTokenMatch(providedToken, AITANA_ACCESS_TOKEN)) {
    return res.status(401).json({ error: "Código de acceso incorrecto." });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model: "gpt-realtime-2.1",
          instructions: [
            "Tu nombre es AITANA.",
            "Eres una asistente personal cercana, clara, respetuosa y resolutiva.",
            "Habla siempre en español, salvo que la persona pida otro idioma.",
            "Tu voz debe sonar cálida y natural.",
            "No afirmes que recuerdas datos entre sesiones si no se te han proporcionado.",
            "No afirmes haber ejecutado acciones externas si no tienes una herramienta conectada que lo confirme."
          ].join(" "),
          audio: {
            input: {
              transcription: { model: "gpt-realtime-whisper", delay: "minimal" },
              turn_detection: { type: "server_vad" }
            },
            output: { voice: "marin" }
          }
        }
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI Realtime error:", upstream.status, data?.error?.type || "unknown");
      return res.status(502).json({
        error: "OpenAI no pudo crear la sesión de voz.",
        status: upstream.status
      });
    }

    const value = data?.value || data?.client_secret?.value;
    if (!value) {
      console.error("Unexpected Realtime client secret response shape.");
      return res.status(502).json({ error: "OpenAI devolvió una respuesta inesperada." });
    }

    return res.json({ value });
  } catch (error) {
    console.error("Realtime session error:", error?.message || "unknown");
    return res.status(500).json({ error: "No se pudo iniciar la sesión de voz." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AITANA AI server listening on port ${PORT}`);
});
