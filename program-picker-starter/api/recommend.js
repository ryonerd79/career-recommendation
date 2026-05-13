// ============================================
// BACKEND SERVERLESS FUNCTION
// This file runs on Vercel's servers — NOT in the browser.
// THIS is where your API key lives safely.
// ============================================

export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ error: "Method not allowed" });
  }

  const { experience, goals } = request.body;

  if (!experience || !goals) {
    return response.status(400).json({ error: "Missing answers" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return response.status(500).json({ error: "API key not configured" });
  }

  const prompt = `
You are a friendly advisor.
Recommend ONE field based on the user's answers and explain why in 2-3 sentences.

Programs: Software engineering, Business Management, Psychology, Enterprise

User answers:
- Experience: ${experience}
- Goals: ${goals}

`;

  try {
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );

    if (!geminiResponse.ok) throw new Error("Gemini request failed");

    const data = await geminiResponse.json();
    const recommendation =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No recommendation generated.";

    return response.status(200).json({ recommendation });
  } catch (err) {
    console.error(err);
    return response.status(500).json({ error: "Something went wrong" });
  }
}
