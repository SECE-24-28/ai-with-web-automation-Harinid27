import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { chromium } from "playwright";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 5000;
const MODEL = "gemini-2.5-flash";
const MAX_SCRAPED_CHARS = 20000;
const STYLE_HINTS = {
  balanced: "Provide a balanced response with clear structure and practical detail.",
  concise: "Keep the response concise and direct.",
  detailed: "Provide a detailed and comprehensive explanation with examples when useful.",
};

async function scrapeWebsite(url) {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    const title = await page.title();
    const websiteData = await page.locator("body").innerText();
    const text = websiteData.slice(0, MAX_SCRAPED_CHARS);
    return {
      url,
      title: title || url,
      text,
      excerpt: text.slice(0, 600),
      charCount: text.length,
    };
  } finally {
    await browser.close();
  }
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, options } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array required" });
    }
    const last = messages[messages.length - 1];
    if (!last || last.role !== "user" || !String(last.content || "").trim()) {
      return res.status(400).json({ error: "Empty prompt" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });

    const style = options?.style && STYLE_HINTS[options.style] ? options.style : "balanced";
    const systemPrompt = String(options?.systemPrompt || "").trim();
    const sourceUrl = String(options?.sourceUrl || "").trim();

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content) }],
    }));

    let scraped = null;
    let scrapeError = null;

    if (sourceUrl) {
      let normalizedUrl;
      try {
        normalizedUrl = new URL(sourceUrl).toString();
      } catch {
        return res.status(400).json({ error: "Invalid sourceUrl" });
      }

      try {
        scraped = await scrapeWebsite(normalizedUrl);
        contents.splice(contents.length - 1, 0, {
          role: "user",
          parts: [
            {
              text: [
                `Website URL: ${scraped.url}`,
                `Website Title: ${scraped.title}`,
                "",
                "Visible page text:",
                scraped.text || "(No visible text found)",
                "",
                "Use the website content above as context for the user's latest message.",
              ].join("\n"),
            },
          ],
        });
      } catch (error) {
        scrapeError = error instanceof Error ? error.message : "Unable to scrape website";
        console.error("Scrape error", normalizedUrl, error);
      }
    }

    if (systemPrompt || STYLE_HINTS[style]) {
      const instruction = [
        systemPrompt,
        STYLE_HINTS[style],
      ]
        .filter(Boolean)
        .join("\n\n");

      contents.unshift({
        role: "user",
        parts: [{ text: `Instruction:\n${instruction}` }],
      });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents }),
    });

    if (!r.ok) {
      const t = await r.text();
      console.error("Gemini error", r.status, t);
      return res.status(502).json({ error: `Gemini API error (${r.status})` });
    }

    const data = await r.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    res.json({ reply, source: scraped, scrapeError });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err instanceof Error ? err.message : "Internal server error",
    });
  }
});

app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
