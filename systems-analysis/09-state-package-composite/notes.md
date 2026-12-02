# State Machine, Package and Composite Structure Diagrams: one-page cheat sheet

## Definitions
- **Behavioral state machine:** the states of one object over its life and the events that change them.
- **State:** rounded box, set by attribute values (Scheduled). **Initial:** filled circle. **Final:** bull's-eye.
- **Event:** a message, a condition that becomes true, or time passing. **Transition:** arrow labeled `event [guard]`.
- **Balancing:** the functional, structural and behavioral models must agree with each other.
- **Layers:** foundation, problem domain, data management, human–computer interaction, physical architecture.
- **Package:** a folder of related classes. **Dependency:** dashed arrow A → B, a change in B may force a change in A.
- **Composite structure diagram:** a structured class with its parts (`name : Type [multiplicity]`), connectors and ports.

## Key rules
- Draw a state machine only for complex objects (many C, U, D in the CRUDE matrix).
- Five steps: context, states, layout (initial top left, final bottom right), transitions, validate.
- No black holes (non-final state with no way out), no miracles (non-initial state with no way in), no overlapping guards.
- If an object moves from one "kind" to another over time, they are states, not subclasses.
- Every transition needs a message, a C/U/D entry and an operation; every state shows up as attribute values.
- The UI and data layers depend on the problem domain, never the other way round.

## Common mistakes
1. Guards like [≤ 15] and [≥ 15] that both hold at 15.
2. Modeling Puppy and Adult as subclasses of Dog.
3. A problem-domain package that depends on a DAM package.
4. Drawing a state machine for a class whose behavior never depends on its state.

## 3 practice questions
1. A walk is Scheduled and the event "finish" arrives. No "finish" leaves Scheduled. What happens?
2. Booking Screens depends on Walks. Walks changes. What may have to change?
3. Name three kinds of event that can cause a transition.

<details><summary>Answers</summary>

1. Nothing: the event is ignored (or the diagram is missing a transition).
2. Booking Screens.
3. A message arrives, a condition becomes true, time passes.
</details>
