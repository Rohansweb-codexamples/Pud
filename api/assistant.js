// Vercel serverless endpoint for PUD Studio's embedded assistant.
// Configure OPENAI_API_KEY and GITHUB_TOKEN as server-side environment variables.
const OWNER = process.env.GITHUB_OWNER || "Rohansweb-codexamples";
const REPO = process.env.GITHUB_REPO || "Pud";
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  try {
    const { action = "chat", messages = [], project = {} } = req.body || {};
    if (action === "save") {
      if (!process.env.GITHUB_TOKEN) return res.status(503).json({ error: "GitHub save is not configured. Add GITHUB_TOKEN to the server environment." });
      const slug = String(project.slug || "untitled").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "untitled";
      const path = `projects/${slug}/index.pud`;
      const content = String(project.code || "");
      if (!content.trim()) return res.status(400).json({ error: "There is no project code to save." });
      const url = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`;
      const headers = { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
      const existing = await fetch(url, { headers });
      let sha;
      if (existing.ok) sha = (await existing.json()).sha;
      else if (existing.status !== 404) throw new Error("GitHub could not check the project file.");
      const payload = { message: `Save PUD project: ${slug}`, content: Buffer.from(content, "utf8").toString("base64") };
      if (sha) payload.sha = sha;
      const saved = await fetch(url, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await saved.json();
      if (!saved.ok) throw new Error(result.message || "GitHub save failed.");
      return res.status(200).json({ ok: true, path, url: result.content?.html_url, commit: result.commit?.sha });
    }

    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI is not configured. Add OPENAI_API_KEY to the server environment." });
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: "Send a message first." });
    const system = `You are PUD AI, the game-making assistant inside PUD Studio. Help users design and build complete browser games. The current root editor is the legacy PUD v1 JSON editor, so return valid PUD v1 JSON as the code field when you are changing its project. PUD v1 shape: {pud:1,title,screen:{width,height,background},player:{x,y,width,height,speed,color},platforms:[{x,y,width,height,color}],collectibles:[{x,y,radius,color}],goal:{x,y,width,height,color}}. Preserve existing project properties unless asked to change them. Respond ONLY as a JSON object with keys reply (plain text) and code (complete JSON source string, or empty string if no code change is needed). Do not wrap the object in markdown. Current project source follows:\n${String(project.code || "").slice(0, 30000)}`;
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, instructions: system, input: messages.slice(-12).map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 6000) })) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "AI request failed.");
    const output = (data.output || []).flatMap(item => item.content || []).filter(item => item.type === "output_text").map(item => item.text).join("\n");
    let parsed;
    try { parsed = JSON.parse(output); }
    catch { throw new Error("The AI returned an unexpected format. Please try again."); }
    return res.status(200).json({ reply: String(parsed.reply || ""), code: String(parsed.code || "") });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Unexpected server error." });
  }
};
