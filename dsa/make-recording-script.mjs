// Writes a lesson's recording-script.md from its lesson.js: every line Jenny says, numbered, in order,
// beginner lines included (one clip per line). Usage:  node dsa/make-recording-script.mjs dsa/04-analysis-search
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildPlaylist } from '../assets/jarvis.js';

const folder = process.argv[2];
if (!folder) { console.error('Give a lesson folder, e.g. dsa/04-analysis-search'); process.exit(1); }
const lesson = (await import(pathToFileURL(resolve(folder, 'lesson.js')))).default;

let n = 0, seg = -1, body = '';
for (const item of buildPlaylist(lesson, { difficulty: 'beginner' })) {
  if (item.segIndex !== seg) { seg = item.segIndex; body += `\n### ${lesson.segments[seg].title}\n\n`; }
  body += `${++n}. ${item.text}\n`;
}

writeFileSync(resolve(folder, 'recording-script.md'), `# Recording script: ${lesson.title}

One recording, read in your own calm voice. The text below is generated from \`lesson.js\`
(\`node dsa/make-recording-script.mjs ${folder.replace(/\/$/, '')}\`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (${n} lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.
${body}`);
console.log(`Wrote ${folder.replace(/\/$/, '')}/recording-script.md (${n} lines)`);
