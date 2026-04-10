import { KmEntry } from "../db/repository";

export interface DigestData {
  weekOf: string;
  articles: KmEntry[];
  videos: KmEntry[];
  insights: KmEntry[];
  recipientName: string;
}

export function renderDigestHtml(data: DigestData): string {
  const { weekOf, articles, videos, insights, recipientName } = data;

  const articleRows = articles
    .map(
      (a) => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
          <a href="${escHtml(a.url || "#")}" style="color: #1a73e8; font-size: 16px; font-weight: 600; text-decoration: none;">
            ${escHtml(a.title)}
          </a>
          ${a.author ? `<div style="color: #666; font-size: 13px; margin-top: 2px;">by ${escHtml(a.author)}${a.source ? ` · ${escHtml(a.source)}` : ""}</div>` : ""}
          ${a.summary ? `<div style="color: #333; font-size: 14px; margin-top: 6px;">${escHtml(a.summary)}</div>` : ""}
          ${a.business_relevance ? `<div style="color: #0d6efd; font-size: 13px; margin-top: 4px;"><strong>Trading relevance:</strong> ${escHtml(a.business_relevance)}</div>` : ""}
        </td>
      </tr>`
    )
    .join("");

  const videoRows = videos
    .map(
      (v) => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
          <a href="${escHtml(v.url || "#")}" style="color: #1a73e8; font-size: 16px; font-weight: 600; text-decoration: none;">
            🎥 ${escHtml(v.title)}
          </a>
          ${v.author ? `<div style="color: #666; font-size: 13px; margin-top: 2px;">by ${escHtml(v.author)}</div>` : ""}
          ${v.summary ? `<div style="color: #333; font-size: 14px; margin-top: 6px;">${escHtml(v.summary)}</div>` : ""}
          ${v.business_relevance ? `<div style="color: #0d6efd; font-size: 13px; margin-top: 4px;"><strong>Trading relevance:</strong> ${escHtml(v.business_relevance)}</div>` : ""}
        </td>
      </tr>`
    )
    .join("");

  const insightRows = insights
    .map(
      (i) => `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #eee;">
          <div style="font-size: 14px; color: #333;">
            <strong>${escHtml(i.title)}</strong>
            ${i.author ? ` — ${escHtml(i.author)}` : ""}
          </div>
          ${i.summary ? `<div style="color: #555; font-size: 13px; margin-top: 4px;">${escHtml(i.summary)}</div>` : ""}
          ${i.url ? `<div style="margin-top: 4px;"><a href="${escHtml(i.url)}" style="color: #1a73e8; font-size: 13px;">Read more →</a></div>` : ""}
        </td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f5f5f5; padding: 20px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); padding: 32px 24px; text-align: center;">
            <div style="font-size: 28px; font-weight: 700; color: #fff; letter-spacing: -0.5px;">ASPA Algo Trading</div>
            <div style="font-size: 16px; color: #a8c8ff; margin-top: 8px;">Weekly Learning Plan — ${escHtml(weekOf)}</div>
          </td>
        </tr>

        <!-- Greeting -->
        <tr>
          <td style="padding: 24px 24px 8px;">
            <div style="font-size: 16px; color: #333;">Hi ${escHtml(recipientName)},</div>
            <div style="font-size: 14px; color: #555; margin-top: 8px;">Here's your curated learning plan for this week. Each piece was selected for its relevance to our algo trading operation.</div>
          </td>
        </tr>

        ${articles.length > 0 ? `
        <!-- Articles Section -->
        <tr>
          <td style="padding: 16px 24px 0;">
            <div style="font-size: 20px; font-weight: 700; color: #1a1a2e; border-bottom: 3px solid #0f3460; padding-bottom: 8px;">📖 Articles &amp; Papers to Read</div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 24px;">
            <table width="100%" cellpadding="0" cellspacing="0">${articleRows}</table>
          </td>
        </tr>` : ""}

        ${videos.length > 0 ? `
        <!-- Videos Section -->
        <tr>
          <td style="padding: 16px 24px 0;">
            <div style="font-size: 20px; font-weight: 700; color: #1a1a2e; border-bottom: 3px solid #0f3460; padding-bottom: 8px;">🎥 Videos to Watch</div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 24px;">
            <table width="100%" cellpadding="0" cellspacing="0">${videoRows}</table>
          </td>
        </tr>` : ""}

        ${insights.length > 0 ? `
        <!-- Insights Section -->
        <tr>
          <td style="padding: 16px 24px 0;">
            <div style="font-size: 20px; font-weight: 700; color: #1a1a2e; border-bottom: 3px solid #0f3460; padding-bottom: 8px;">💡 Quick Insights</div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 24px;">
            <table width="100%" cellpadding="0" cellspacing="0">${insightRows}</table>
          </td>
        </tr>` : ""}

        <!-- Footer -->
        <tr>
          <td style="padding: 24px; text-align: center; border-top: 1px solid #eee; margin-top: 16px;">
            <div style="font-size: 13px; color: #888;">Curated by ASPA Algo Trading's AI research pipeline</div>
            <div style="font-size: 12px; color: #aaa; margin-top: 4px;">Focused on earning $20k/month through systematic trading</div>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function escHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
