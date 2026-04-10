import Database from "better-sqlite3";
import { KmRepository, KmEntry } from "../db/repository";
import { DigestData, renderDigestHtml } from "./template";
import { sendEmail } from "./sendgrid";

const RECIPIENT_EMAIL = process.env.DIGEST_RECIPIENT || "scottjilestx@gmail.com";
const RECIPIENT_NAME = process.env.DIGEST_RECIPIENT_NAME || "Scott";

export interface DigestResult {
  subject: string;
  html: string;
  text: string;
  entryCount: number;
  sent: boolean;
  sendResult?: { success: boolean; messageId?: string; error?: string };
}

export function generateDigest(db: Database.Database): DigestResult {
  const repo = new KmRepository(db);

  // Get recent entries by type
  const articles = repo.getByType("article", 5);
  const papers = repo.getByType("paper", 3);
  const videos = repo.getByType("video", 3);
  const posts = repo.getByType("post", 5);

  // Combine articles and papers for the "read" section
  const readSection = [...articles, ...papers].slice(0, 5);
  // Videos section
  const videoSection = videos.slice(0, 3);
  // Posts become "quick insights"
  const insightSection = posts.slice(0, 5);

  const now = new Date();
  const weekOf = formatWeekOf(now);

  const data: DigestData = {
    weekOf,
    articles: readSection,
    videos: videoSection,
    insights: insightSection,
    recipientName: RECIPIENT_NAME,
  };

  const html = renderDigestHtml(data);

  const subject = `Your Weekly Algo Trading Learning Plan — Week of ${weekOf}`;

  // Generate plain text version
  const text = generatePlainText(data, subject);

  return {
    subject,
    html,
    text,
    entryCount: readSection.length + videoSection.length + insightSection.length,
    sent: false,
  };
}

export async function generateAndSendDigest(db: Database.Database): Promise<DigestResult> {
  const digest = generateDigest(db);

  const sendResult = await sendEmail({
    to: RECIPIENT_EMAIL,
    subject: digest.subject,
    html: digest.html,
    text: digest.text,
  });

  return { ...digest, sent: sendResult.success, sendResult };
}

function formatWeekOf(date: Date): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function generatePlainText(data: DigestData, subject: string): string {
  const lines: string[] = [
    subject,
    "=".repeat(subject.length),
    "",
    `Hi ${data.recipientName},`,
    "",
    "Here's your curated learning plan for this week:",
    "",
  ];

  if (data.articles.length > 0) {
    lines.push("📖 ARTICLES & PAPERS TO READ", "─".repeat(30));
    for (const a of data.articles) {
      lines.push(`  • ${a.title}${a.author ? ` — by ${a.author}` : ""}`);
      if (a.summary) lines.push(`    ${a.summary}`);
      if (a.url) lines.push(`    ${a.url}`);
      lines.push("");
    }
  }

  if (data.videos.length > 0) {
    lines.push("🎥 VIDEOS TO WATCH", "─".repeat(30));
    for (const v of data.videos) {
      lines.push(`  • ${v.title}${v.author ? ` — by ${v.author}` : ""}`);
      if (v.summary) lines.push(`    ${v.summary}`);
      if (v.url) lines.push(`    ${v.url}`);
      lines.push("");
    }
  }

  if (data.insights.length > 0) {
    lines.push("💡 QUICK INSIGHTS", "─".repeat(30));
    for (const i of data.insights) {
      lines.push(`  • ${i.title}${i.author ? ` — ${i.author}` : ""}`);
      if (i.summary) lines.push(`    ${i.summary}`);
      lines.push("");
    }
  }

  lines.push("---", "Curated by ASPA Algo Trading's AI research pipeline");
  return lines.join("\n");
}
