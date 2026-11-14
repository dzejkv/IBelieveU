# Development Methodologies, the Unified Process, and UML: one-page cheat sheet

## Definitions
- **Methodology:** a formalized way of carrying out the SDLC (order, rhythm, deliverables, first model).
- **Waterfall:** each phase once, in order. **Iterative and incremental:** all phases again and again on small pieces.
- **Process-centered / data-centered / object-oriented:** what gets modeled first (steps, stored data, or objects holding both).
- **Agile:** people, working software, customers and change first. **DevOps:** operations on the team + continuous deployment. **Custom:** built from plug-compatible components.
- **Unified Process:** phases inception, elaboration, construction, transition; engineering and supporting workflows.
- **UML 2.5:** 15 diagrams, structure (7) and behavior (8).

## Key rules
- OOSAD is use-case driven, architecture-centric (functional, structural, behavioral views) and iterative and incremental.
- An iteration never skips a phase; it runs all of them on a small piece.
- UP deliverables: inception → vision document; elaboration → UML models + executable baseline; construction → beta release; transition → working system, manuals, support plan.
- Project management is the only workflow active in every phase. Version control matters most in construction.
- Enhanced UP adds a production phase and the operations-and-support and infrastructure-management workflows.
- Polymorphism: one message, interpreted by each class; dynamic binding picks the method at run time (risk: a run-time error when no method matches).

## Common mistakes
1. Saying an iterative method "skips analysis".
2. Mixing up inception (should we build it?) and elaboration (what exactly, with which architecture?).
3. Calling the use-case diagram a structure diagram (it is behavioral).
4. Replacing polymorphism with if statements that pick sendEmail, sendSms, sendPush.

## 3 practice questions
1. A small team in one room, users who test often: which approach fits, and why?
2. In which UP phase is the first end-to-end build that books one walk?
3. LeadWalker is a-kind-of Walker, which is a-kind-of Person. Where should the attribute phone be declared?

<details><summary>Answers</summary>

1. Agile: small, co-located team and frequent feedback.
2. Elaboration (the executable baseline).
3. In Person, once; Walker and LeadWalker inherit it.
</details>
