# Recording script: Data Management Layer Design

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/10-data-management`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (56 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Where the objects live

1. The data management layer decides how objects are stored and found again: in files, a relational database, an object database or a NoSQL store.
2. Between each problem-domain class and its storage sits a data access and manipulation class, the DAM class. All the SQL lives there.
3. A relational database keeps data in tables. Each row has a primary key, and a foreign key points to a row in another table.

### Change the storage

4. Pawtrail moves the walks to a different table design. What has to change?
5. Walk table changes.
6. WalkDAM depends on Walk table, so it may have to change too.
7. 1 other part may have to change: WalkDAM.
8. Only the DAM class. The Walk class depends on nothing in the data management layer, so it does not change at all.

### Classes into tables

9. Eight rules turn a class diagram into relational tables. Ask about each part in turn.
10. Row 1: "Walk (a concrete class)".
11. None of the questions fits, so: table (1).
12. Row 2: "Walk.minutes (one value)".
13. Is it a single-valued attribute? Yes, so: column (2).
14. Row 3: "Walk.price() (a method)".
15. Is it a method? Yes, so: stored procedure or code (3).
16. Row 4: "Walk 1 — 0..1 Rating".
17. Is it one-to-one? Yes, so: FK in both tables (4).
18. Row 5: "Owner.phones (several numbers)".
19. Can it hold several values? Yes, so: new table (5).
20. Row 6: "Walk 0..* — 1..3 Dog".
21. Is it many-to-many? Yes, so: link table (6).
22. Row 7: "Walker 1 — 0..* Walk".
23. Is it one-to-many? Yes, so: FK on the many side (7).
24. Row 8: "LeadWalker → Walker".
25. Is it inheritance? Yes, so: same key or flatten (8).
26. Totals: table (1) 1, column (2) 1, stored procedure or code (3) 1, FK in both tables (4) 1, new table (5) 1, link table (6) 1, FK on the many side (7) 1, same key or flatten (8) 1.
27. The many-to-many link between walks and dogs becomes its own table, WalkDog, with both keys. The one-to-many link to the walker is just a walkerNo column in Walk.

### Normalization

28. Pawtrail's old walk sheet repeats the owner's name on every walk and has room for only two dogs. Normalize it.
29. Row 1: "walkDate".
30. None of the questions fits, so: stays where it is. It describes the walk itself, so it depends on the whole key.
31. Row 2: "ownerNo".
32. None of the questions fits, so: stays where it is. Which owner booked this walk is a fact about the walk. It stays, as a foreign key.
33. Row 3: "ownerName".
34. Does it depend on another non-key field? Yes, so: 3NF: its own table. It depends on ownerNo, not on the walk.
35. Row 4: "walkerName".
36. Does it depend on another non-key field? Yes, so: 3NF: its own table. It depends on walkerNo, not on the walk.
37. Row 5: "dog1, dog2".
38. Does it repeat, or hold more than one value? Yes, so: 1NF: new table WalkDog. The same field twice, and no room for a third dog.
39. Row 6: "dogName (in WalkDog)".
40. Does it depend on only part of the key? Yes, so: 2NF: new table Dog. WalkDog's key is walkNo plus dogNo, and the name depends on dogNo alone.
41. Totals: stays where it is 2, 3NF: its own table 2, 1NF: new table WalkDog 1, 2NF: new table Dog 1.
42. Every non-key field depends on the key, the whole key, and nothing but the key. The sheet becomes five tables: Walk, WalkDog, Dog, Owner and Walker.

### How big will it get?

43. Last, estimate the size: 8,000 walks today, 1,200 more every month, for two years.
44. walkNo: 4 bytes. Record so far: 4.
45. walkDate: 8 bytes. Record so far: 12.
46. startTime: 4 bytes. Record so far: 16.
47. minutes: 2 bytes. Record so far: 18.
48. walkerNo: 4 bytes. Record so far: 22.
49. ownerNo: 4 bytes. Record so far: 26.
50. notes: 50 bytes. Record so far: 76.
51. One row holds 76 bytes of data.
52. The database needs about 25% more for its own work: 19 bytes.
53. Total: 95 bytes per row.
54. 8,000 rows now × 95 = 760,000 bytes.
55. After 24 months: 8,000 + 24 × 1,200 = 36,800 rows × 95 = 3,496,000 bytes, about 3.5 MB.
56. About three and a half megabytes for this table. Do the same for every table, add them up, and the server can be sized.
