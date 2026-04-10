import express from "express";
import fs from "fs";
import path from "path";
import { getDb, migrate } from "./db/schema";
import { KmRepository } from "./db/repository";
import { getTranscript, searchVideos, extractVideoId } from "./youtube";
import { summarizeContent } from "./summarize";
import { generateDigest, generateAndSendDigest } from "./email/digest";

const PORT = parseInt(process.env.KM_PORT || "3200", 10);

// Ensure data dir exists
const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = getDb();
migrate(db);
const repo = new KmRepository(db);

const app = express();
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../public")));

// List entries with optional search
app.get("/api/entries", (req, res) => {
  const { q, type, limit = "50", offset = "0" } = req.query;
  const lim = parseInt(limit as string, 10);

  if (q) {
    const results = repo.search(q as string, lim);
    return res.json({ entries: results, total: results.length });
  }

  if (type) {
    const results = repo.getByType(type as string, lim);
    return res.json({ entries: results, total: results.length });
  }

  const entries = repo.getAll(lim, parseInt(offset as string, 10));
  const total = repo.count();
  res.json({ entries, total });
});

// Get single entry
app.get("/api/entries/:id", (req, res) => {
  const entry = repo.getById(parseInt(req.params.id, 10));
  if (!entry) return res.status(404).json({ error: "Not found" });
  res.json(entry);
});

// Ingest a YouTube video: fetch transcript, summarize, store
app.post("/api/ingest/youtube", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "url is required" });

    console.log(`Ingesting YouTube video: ${url}`);
    const transcript = await getTranscript(url);
    console.log(`Got transcript for: ${transcript.title} (${transcript.transcript.length} chars)`);

    let summary;
    try {
      summary = await summarizeContent(transcript.title, transcript.transcript, `YouTube - ${transcript.author}`);
      console.log(`Summarized: ${transcript.title}`);
    } catch (err) {
      console.warn(`Summarization failed, storing without summary:`, err);
      summary = null;
    }

    const id = repo.insert({
      type: "video",
      title: transcript.title,
      url: transcript.url,
      author: transcript.author,
      source: "YouTube",
      published_at: transcript.publishedAt,
      raw_content: transcript.transcript,
      summary: summary?.summary,
      key_concepts: summary?.key_concepts,
      business_relevance: summary?.business_relevance,
      tags: summary?.tags,
      asset_classes: summary?.asset_classes,
      strategy_types: summary?.strategy_types,
    });

    res.json({ id, title: transcript.title, status: "ingested" });
  } catch (err: any) {
    console.error("Ingest error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Ingest an article/post manually
app.post("/api/ingest/article", async (req, res) => {
  try {
    const { title, url, author, source, content, type = "article" } = req.body;
    if (!title || !content) return res.status(400).json({ error: "title and content are required" });

    let summary;
    try {
      summary = await summarizeContent(title, content, source || "Manual");
    } catch (err) {
      console.warn(`Summarization failed:`, err);
      summary = null;
    }

    const id = repo.insert({
      type: type as any,
      title,
      url,
      author,
      source: source || "Manual",
      raw_content: content,
      summary: summary?.summary,
      key_concepts: summary?.key_concepts,
      business_relevance: summary?.business_relevance,
      tags: summary?.tags,
      asset_classes: summary?.asset_classes,
      strategy_types: summary?.strategy_types,
    });

    res.json({ id, title, status: "ingested" });
  } catch (err: any) {
    console.error("Ingest error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Search YouTube videos (discovery)
app.get("/api/youtube/search", async (req, res) => {
  try {
    const { q, limit = "10" } = req.query;
    if (!q) return res.status(400).json({ error: "q is required" });
    const results = await searchVideos(q as string, parseInt(limit as string, 10));
    res.json({ results });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Stats
app.get("/api/stats", (_req, res) => {
  const total = repo.count();
  const byType = db.prepare("SELECT type, COUNT(*) as count FROM entries GROUP BY type").all();
  res.json({ total, byType });
});

// Preview weekly digest (returns HTML without sending)
app.get("/api/digest/preview", (_req, res) => {
  try {
    const digest = generateDigest(db);
    res.json({
      subject: digest.subject,
      entryCount: digest.entryCount,
      html: digest.html,
      text: digest.text,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Render digest as HTML page (for visual review)
app.get("/api/digest/preview.html", (_req, res) => {
  try {
    const digest = generateDigest(db);
    res.setHeader("Content-Type", "text/html");
    res.send(digest.html);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Send weekly digest email (requires SENDGRID_API_KEY)
app.post("/api/digest/send", async (_req, res) => {
  try {
    const result = await generateAndSendDigest(db);
    res.json({
      sent: result.sent,
      subject: result.subject,
      entryCount: result.entryCount,
      sendResult: result.sendResult,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`KM Backend running on port ${PORT}`);
});
