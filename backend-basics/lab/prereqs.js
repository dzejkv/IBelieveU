// The "Before you start" list shared by every Backend Basics lab. prereqs(week, ...extra) adds the lab's week setting.
export const prereqs = (week, ...extra) => [
  'Docker is running. Start the lab once with `./backend-basics/lab/lab.sh start` (the API on `http://127.0.0.1:8250`, MySQL 8.4 on `127.0.0.1:3322`).',
  `Set the lab to this week: \`./backend-basics/lab/lab.sh week ${week}\`. The lab holds the finished app; the setting switches off the locks of later weeks (tokens from Week 7, roles from Week 8), so every request here works exactly as written.`,
  'Reset the data before each lab: `./backend-basics/lab/lab.sh reset`. The lab\'s "today" is always **2026-11-13**, so dates and fees repeat exactly.',
  'The code lives in `backend-basics/lab/app/`. Edit it in your editor; the container sees every change at once.',
  ...extra,
];
