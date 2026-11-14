# Functional and Nonfunctional Requirements: one-page cheat sheet

## Definitions
- **Requirement:** what the system must do, or a property it must have.
- **Business requirement:** what is needed, user's words (analysis). **System requirement:** how, developer's words (design).
- **Functional:** a process the system performs or information it keeps.
- **Nonfunctional types:** operational (environment), performance (speed, capacity, reliability), security (who may do what), cultural and political (laws, languages, customs).
- **Quality:** functional (how much of the problem is solved) and nonfunctional: external (efficiency, reliability, usability) and internal (maintainability, portability, reusability, testability).

## Key rules
- Test: a process or information? Functional. Otherwise pick the nonfunctional type.
- A good requirement is clear, testable, single and about the need.
- Every performance requirement needs a number.
- Write "none anticipated" when a nonfunctional type has nothing, so readers know you asked.
- Split mixed statements: "book a walk using a Google account" = functional + security.
- Users rarely mention nonfunctional requirements: ask about all four types on purpose.

## Common mistakes
1. Calling "Only the coordinator can refund" functional because it has a verb (it is security).
2. Writing wishes ("fast", "easy", "secure") with no number or rule.
3. Writing the solution ("a Cancel button", "use PostgreSQL") instead of the need.
4. Two requirements in one line.

## 3 practice questions
1. Classify: "The walker app runs on Android and iPhone."
2. Classify: "The system keeps each dog's vet phone number."
3. Rewrite as testable: "The app is easy to use."

<details><summary>Answers</summary>

1. Nonfunctional: operational.
2. Functional (information the system keeps).
3. For example: a new owner books a first walk without help in under 4 minutes.
</details>
