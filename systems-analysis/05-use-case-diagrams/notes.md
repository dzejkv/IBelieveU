# Use Cases and Use-Case Diagrams: one-page cheat sheet

## Definitions
- **Use case:** one goal of an actor, named verb + noun. A logical model (what, not how).
- **Scenario:** one path through a use case (booking for one dog, booking for two).
- **Actor:** a role or an outside system, always outside the boundary.
- **Subject boundary:** the box that marks the scope.
- **Association:** a line between one actor and one use case.
- **«include»** = always; **«extend»** = sometimes; **generalization** = a kind of.

## Key rules
- Include arrow: base → included. Extend arrow: extension → base. Generalization: special → general, hollow triangle at the general.
- Every use case benefits an actor (or is included or extended).
- No line joins two actors; a use-case diagram shows no order.
- All use cases on one diagram sit at the same level; aim for roughly 5 to 15.
- Five steps to find use cases: requirements, boundary, actors and goals (CRUDE questions), major use cases, review.
- Four steps to draw: use cases, actors, boundary, associations. Then check.

## Common mistakes
1. Pointing the extend arrow from the base to the extension.
2. A person's name as an actor, or an actor inside the boundary.
3. Use cases named after buttons or database actions ("Tap Pay Button", "Save Walk").
4. Splitting every step into its own oval joined with include.

## 3 practice questions
1. "Book Walk always checks for a free walker." Which relationship, and which way?
2. Is "the bookings database" an actor?
3. Is "cancel a walk" a separate use case next to "book a walk"?

<details><summary>Answers</summary>

1. «include», arrow from Book Walk to Check Walker Availability.
2. No: it is part of the system.
3. Usually not: book and cancel are scenarios of one goal, e.g. Manage Bookings.
</details>
