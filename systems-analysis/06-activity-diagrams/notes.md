# Activity Diagrams and Use-Case Descriptions: one-page cheat sheet

## Definitions
- **Action / activity:** rounded box, verb + noun.
- **Initial node** (filled circle), **activity final** (bullseye: stops everything), **flow final** (circle with a cross: stops one path).
- **Decision / merge:** diamond; one path chosen by a [guard]. **Fork / join:** thick bar; all paths in parallel, the join waits for all.
- **Swimlane:** shows who does each action. **Object flow:** an object moving between actions.
- **Use-case description:** overview (name, ID, actor, stakeholders and interests, description, trigger), relationships, flows of events (normal, alternate, exceptional).

## Key rules
- Follow a token: start, actions, decisions, forks, joins, final.
- Check every diagram: no black holes (in, no out), no miracles (out, no in), a guard on every arrow out of a decision.
- One activity diagram per use case in this course.
- Write each step as "who does what", one action per step, at the user's level.
- Alternate flows branch from a numbered step of the normal flow (2a, 3a).
- The three functional models (use-case diagram, activity diagram, description) must agree.

## Common mistakes
1. Using a fork where a decision is meant (or the other way round).
2. Ending a side path with the activity final node and stopping the whole process by accident.
3. Arrows out of a decision without guards.
4. Steps with no actor ("Choose a time.") or with technical detail ("INSERT a row").

## 3 practice questions
1. An action has an incoming arrow but no outgoing one. What is it called?
2. Which node lets a token through only when every incoming path has delivered one?
3. Rewrite as a proper step: "The booking is checked and confirmed."

<details><summary>Answers</summary>

1. A black hole.
2. A join.
3. Two steps: "2. The system checks for a free walker. 3. The system confirms the walk."
</details>
