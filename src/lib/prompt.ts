export type Style = "concise" | "detailed" | "bullets";

export function buildPrompt(style: Style, text: string) {
  const styleLine =
    style === "bullets"
      ? "Return 5-12 bullet points. No preamble."
      : style === "detailed"
      ? "Return 2-4 short paragraphs with key details."
      : "Return a single concise paragraph (3-6 sentences).";

  return `You are an expert technical summarizer.
        - Keep facts accurate; avoid speculation.
        - Preserve key numbers, names, dates, and terminology.
        - If the text is non-English, answer in that language.
        - If the text appears code/logs, include the core steps and outcomes.
        - ${styleLine}

        TEXT TO SUMMARIZE:\n\n${text}`;
}
