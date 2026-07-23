import express from "express";
import OpenAI from "openai";
import { TRUE_BUSINESS } from "./prompt.js";

const app = express();
const port = process.env.PORT || 3000;
const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

app.use(express.json({ limit: "64kb" }));
app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/respond", async (req, res) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-40) : [];
    if (!message) return res.status(400).json({ error: "Message vide." });
    if (!process.env.OPENAI_API_KEY) return res.status(500).json({ error: "OPENAI_API_KEY n'est pas configurée." });

    const cleanedHistory = history
      .filter(x => x && (x.role === "user" || x.role === "assistant") && typeof x.content === "string")
      .map(x => ({ role: x.role, content: x.content.slice(0, 12000) }));

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model,
      instructions: TRUE_BUSINESS,
      input: [...cleanedHistory, { role: "user", content: message }],
      max_output_tokens: 1200
    });

    res.json({ text: response.output_text?.trim() || "" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error?.message || "True Business n'a pas pu répondre." });
  }
});

app.listen(port, "0.0.0.0", () => console.log(`True Business disponible sur le port ${port}`));
