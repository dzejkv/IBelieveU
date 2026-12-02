# Sequence and Communication Diagrams: one-page cheat sheet

## Definitions
- **Behavioral model:** how objects work together over time. Interaction diagrams follow one use case; state machines follow one object.
- **Sequence diagram:** actors and objects across the top, dashed **lifelines** down, messages in time order (top to bottom).
- **Call:** solid arrow, `name(arguments)`. **Return:** dashed arrow with the answer, only if not obvious.
- **Frame:** `loop [condition]` repeats, `ref` points to another diagram, `sd` names the diagram.
- **Instance sequence diagram:** one scenario (one path through the activity diagram). **Generic:** all scenarios at once.
- **Communication diagram:** the same messages on the links between objects, numbered 1, 2, 2.1; `*` marks repetition.
- **CRUDE matrix:** sender (row) × receiver (column); each message adds C, R, U, D or E.

## Key rules
- The initiator of the scenario stands on the left; order the rest by when they take part.
- An object created during the scenario has its box lower down, level with the create message. An X ends a temporary object.
- Draw one instance diagram per scenario; no [conditions] on instance diagrams.
- Six steps: context, actors and objects, lifelines, messages, execution occurrences, validate.
- In the CRUDE matrix every class needs a C in its column; many C, U, D entries mean a complex object (draw a state machine).
- Behavioral modeling often changes the use cases and the class diagram too: iterate.

## Common mistakes
1. Drawing one huge generic diagram with every scenario and condition.
2. Putting the CRUDE letter in receiver:sender instead of sender:receiver.
3. Drawing a return for every call (only when the answer is not obvious).
4. Placing a created object at the top, as if it existed before the scenario.

## 3 practice questions
1. Booking a walk: walker free, or waitlisted. How many instance sequence diagrams?
2. The Scheduler sends `create(...)` to a Walk. Which cell and which letter?
3. A communication diagram shows `*2: getSize()`. What does the asterisk mean?

<details><summary>Answers</summary>

1. Two: one per scenario.
2. Scheduler:Walk, C.
3. The message repeats (once per dog).
</details>
