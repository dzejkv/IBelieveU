// Finds a function (or one line) in real source code by its signature, so lessons can point
// at code by name instead of brittle line numbers. Includes the comment lines just above it.
export function extractSnippet(source, signature) {
  const lines = source.split('\n');
  const at = lines.findIndex(l => l.includes(signature));
  if (at < 0) return null;
  let start = at;
  while (start > 0 && lines[start - 1].trim().startsWith('//')) start--;
  let end = at;
  if (lines[at].includes('{')) {
    let depth = 0;
    for (let i = at; i < lines.length; i++) {
      for (const ch of lines[i]) { if (ch === '{') depth++; else if (ch === '}') depth--; }
      if (depth <= 0) { end = i; break; }
    }
  }
  // drop the shared indentation so the snippet reads cleanly
  const block = lines.slice(start, end + 1);
  const indent = Math.min(...block.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  return { start: start + 1, end: end + 1, text: block.map(l => l.slice(indent)).join('\n') };
}
