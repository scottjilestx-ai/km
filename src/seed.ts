import fs from "fs";
import path from "path";
import { getDb, migrate } from "./db/schema";
import { KmRepository } from "./db/repository";
import { getTranscript, searchVideos } from "./youtube";
import { summarizeContent } from "./summarize";

const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = getDb();
migrate(db);
const repo = new KmRepository(db);

// Seed YouTube videos on algo trading topics
const SEED_QUERIES = [
  "algorithmic trading python tutorial 2024",
  "quantitative trading strategies explained",
  "machine learning stock trading",
  "AI trading bot development",
  "risk management algorithmic trading",
];

// Direct video URLs for high-quality content
const SEED_VIDEOS = [
  "https://www.youtube.com/watch?v=xfzGZB4HhEE", // Quantitative Trading Full Course
  "https://www.youtube.com/watch?v=GwV0gfEL4IU", // Algo trading for beginners
];

async function ingestVideo(url: string): Promise<void> {
  try {
    // Check if already exists
    const existing = repo.search(url, 1);
    if (existing.length > 0) {
      console.log(`  Skipping (already exists): ${url}`);
      return;
    }

    console.log(`  Fetching transcript: ${url}`);
    const transcript = await getTranscript(url);
    console.log(`  Got: "${transcript.title}" (${transcript.transcript.length} chars)`);

    let summary: Awaited<ReturnType<typeof summarizeContent>> | null = null;
    try {
      summary = await summarizeContent(transcript.title, transcript.transcript, `YouTube - ${transcript.author}`);
      console.log(`  Summarized successfully`);
    } catch (err) {
      console.warn(`  Summarization failed, storing raw:`, (err as Error).message);
    }

    repo.insert({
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
    console.log(`  Stored: ${transcript.title}`);
  } catch (err) {
    console.warn(`  Failed to ingest ${url}:`, (err as Error).message);
  }
}

async function seedFromSearch(query: string, maxVideos = 3): Promise<void> {
  console.log(`\nSearching: "${query}"`);
  try {
    const videos = await searchVideos(query, maxVideos);
    for (const v of videos) {
      await ingestVideo(v.url);
    }
  } catch (err) {
    console.warn(`  Search failed for "${query}":`, (err as Error).message);
  }
}

async function main() {
  console.log("=== KM Seeding Script ===\n");

  // Seed direct videos first
  console.log("--- Seeding direct videos ---");
  for (const url of SEED_VIDEOS) {
    await ingestVideo(url);
  }

  // Seed from search queries
  console.log("\n--- Seeding from search ---");
  for (const query of SEED_QUERIES) {
    await seedFromSearch(query, 2);
  }

  const total = repo.count();
  console.log(`\n=== Seeding complete. Total entries: ${total} ===`);
  db.close();
}

main().catch(console.error);
