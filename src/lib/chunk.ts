export function chunkText(input: string, max = 8000): string[] {
  if (input.length <= max) return [input];
  const chunks: string[] = [];
  let i = 0;

  while (i < input.length) {
    const end = Math.min(i + max, input.length);
    // try to end on a sentence boundary
    let j = input.lastIndexOf("\n\n", end);
    if (j <= i) j = input.lastIndexOf(". ", end);
    if (j <= i) j = end;
    chunks.push(input.slice(i, j));
    i = j;
  }
  return chunks;
}
