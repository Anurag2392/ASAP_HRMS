import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Lazy initializer for Gemini client
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in secrets.");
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

// ----------------------------------------------------
// API ROUTES FOR GEMINI INTELLIGENCE
// ----------------------------------------------------

// 1. Text Generation & Reasoning (Resume Screening, JD Generator, Anomaly Audit)
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { prompt, systemInstruction, model = "gemini-3.6-flash" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: systemInstruction
        ? { systemInstruction }
        : undefined,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Generate Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate content" });
  }
});

// 2. Google Search Grounding for HR Guidelines, Labour Laws & Benchmarks
app.post("/api/gemini/search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `You are an expert Indian Labour Law, HR compliance, and compensation benchmarking consultant for ASAP Learning / Way2Class Pvt. Ltd. (located in Dehradun, Uttarakhand). 
Answer the user query accurately based on current, real-world Indian regulations, Shops & Establishments Act, EPF/ESI rules, or current salary standards.
Query: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    res.json({
      text: response.text,
      groundingSources: groundingChunks,
    });
  } catch (error: any) {
    console.error("Gemini Search Error:", error);
    res.status(500).json({ error: error.message || "Failed to execute search grounding" });
  }
});

// 3. Multi-turn Chat Assistant for HR Policies & Management
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, systemInstruction } = req.body;
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array required" });
    }

    const ai = getGenAI();
    const chat = ai.chats.create({
      model: "gemini-3.6-flash",
      config: {
        systemInstruction:
          systemInstruction ||
          "You are 'HR Advisor AI', an intelligent, polite, and authoritative HR assistant for Way2Class Pvt. Ltd. & ASAP Learning. You assist HR managers and team members with leave rules (SL, CL, EL 180-day threshold), payroll formulas (Basic, HRA, DA, Special, PF, ESI, LOP), recruitment strategies, and workplace communication.",
      },
    });

    let lastResponse = "";
    for (const msg of messages) {
      if (msg.role === "user") {
        const resp = await chat.sendMessage({ message: msg.content });
        lastResponse = resp.text || "";
      }
    }

    res.json({ text: lastResponse });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to communicate with HR AI" });
  }
});

// 4. Image Generation for HR Announcements, Certificates & Hiring Banners
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio = "1:1", imageSize = "1K" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: imageSize as any,
        },
      },
    });

    let imageUrl = null;
    let textResponse = "";

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
      } else if (part.text) {
        textResponse += part.text + " ";
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: "Image generation completed but no image data returned." });
    }

    res.json({ imageUrl, text: textResponse.trim() });
  } catch (error: any) {
    console.error("Gemini Image Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate image" });
  }
});

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "ASAP Learning HR Studio" });
});

// VITE MIDDLEWARE / PRODUCTION STATIC SERVING
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 ASAP Learning HR Studio running on http://localhost:${PORT}`);
  });
}

startServer();
