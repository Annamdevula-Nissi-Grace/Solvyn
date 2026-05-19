export async function generateAI(prompt, system, web = false) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, system, web }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch AI response");
  }

  return data?.text || data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

