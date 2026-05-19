export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { prompt = "", system = "", web = false } = req.body || {};
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is missing on the server" });
    }

    const fullPrompt = [system, prompt].filter(Boolean).join("\n\n");
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tools: web ? [{ google_search: {} }] : undefined,
          contents: [
            {
              parts: [
                {
                  text: fullPrompt,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      const details = data?.error?.message || "Gemini API request failed";
      return res.status(response.status).json({ error: details });
    }

    const text = data?.candidates?.[0]?.content?.parts?.map((part) => part?.text || "").join("").trim() || "";
    return res.status(200).json({ text, raw: data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: err?.message || "Failed to fetch from Gemini",
    });
  }
}
