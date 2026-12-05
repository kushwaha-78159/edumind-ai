export async function askGemini(prompt: string, system = "You are EduMind AI, an expert Indian student tutor.") {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite",
        input: prompt,
        system_instruction: system,
      }),
      signal: AbortSignal.timeout(60000),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini API failed");
  }

  const output =
    data.output_text ||
    data.steps?.flatMap((s: any) => s.content || [])
      .map((p: any) => p.text || "").join("\n");

  if (!output) throw new Error("AI returned an empty response");
  return output;
}

export function extractJson(text: string) {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("Invalid AI JSON response");
  return JSON.parse(cleaned.slice(start, end + 1));
}
