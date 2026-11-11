# Contributing to I Believe U

Something missing, unclear or wrong? You're welcome to help. The knowledge here is meant to be public.

## Small things: open an issue
Found a mistake, a confusing explanation, or a topic that should be here?
[Open an issue](https://github.com/dzejkv/IBelieveU/issues/new) and say:
- which lesson (e.g. `dsa/02-linked-list`)
- what's wrong or missing
- how you'd fix it, if you know

No code needed.

## Bigger things: open a pull request
1. Fork the repo and create a branch named after your change (e.g. `fix-reverse-explanation` or `03-stacks-queues`).
2. Make your change. For a new lesson, copy the shape of [`dsa/02-linked-list/`](dsa/02-linked-list/):
   - code with a small test (`test.cpp` with `assert`s is enough)
   - `README.md`: how to run it, plus the key ideas
   - `notes.md`: a one-page cheat sheet (definitions, Big-O, common mistakes, 3 practice questions)
3. Check that it runs: `clang++ -std=c++20 test.cpp -o tests && ./tests`
4. Open a pull request saying what you changed and why.

## A few rules
- **Keep it simple.** Small, clear code beats clever code. These lessons are for learning.
- **Explain, don't just paste.** If you add code, add a sentence on *why* it works.
- **No graded work.** Don't add solutions to current assignments or exams, and don't submit anything from here as your own coursework.
- **Be kind** in issues and reviews. Everyone here is learning.
