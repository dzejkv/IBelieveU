# Class and Object Diagrams: one-page cheat sheet

## Definitions
- **Structural model:** what the system knows (classes, attributes, operations, relationships).
- **Class:** a template; **object:** one instance (underlined "rex: Dog" on an object diagram).
- **CRC card:** class, responsibilities, collaborators.
- **Multiplicity:** 1, 0..1, 0..*, 1..*, or a range like 1..3.
- **Generalization** (a-kind-of, hollow triangle), **aggregation** (a-part-of, hollow diamond), **composition** (part dies with the whole, filled diamond), **association** (any other link).
- **Visibility:** + public, # protected, - private.

## Key rules
- Find classes by text analysis, brainstorming, common object lists and patterns; then challenge every candidate.
- Text analysis: common noun → class, proper noun → object, doing verb → operation, adjective → attribute, "is a" → generalization, "has" → association or aggregation.
- Attributes are simple values; a complex attribute becomes a relationship to another class.
- Use an association class only when the link itself has data.
- Generalization must pass the substitution test.
- If a valid object diagram cannot be drawn, the class diagram is wrong.

## Common mistakes
1. Making every noun a class (some are attributes, some are instances).
2. Putting a multiplicity at the wrong end of the line.
3. Using generalization for "has a" (that is aggregation or association).
4. Adding operations the requirements never ask for.

## 3 practice questions
1. Each Walk has 1..3 dogs. Does a walk with zero dogs fit?
2. Text analysis: what does "Rex" in "Rex is a shy dog" suggest?
3. Route and Waypoint: waypoints only exist as part of one route. Which relationship?

<details><summary>Answers</summary>

1. No: the lower bound is 1.
2. An object (an instance of Dog).
3. Composition (filled diamond at Route).
</details>
