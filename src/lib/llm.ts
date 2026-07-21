import OpenAI from "openai";

export async function isLink(text: string): Promise<boolean> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: `Does this message contain a URL/link? Respond with ONLY "yes" or "no".\n\nMessage: ${text}`,
      },
    ],
  });

  const answer = completion.choices[0]?.message?.content?.trim().toLowerCase() ?? "";
  return answer.startsWith("yes");
}
