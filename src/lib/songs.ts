/** Parse textarea: one song per line */
export function parseSongLines(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}
