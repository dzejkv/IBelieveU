<?php
// A stand-in for somebody else's API: a shared book catalogue that Shelfie calls in Week 6.
// In real life this runs on another company's server; in the lab it is one file next to Shelfie.
// GET /catalogue/search.php?title=Dune -> {"results": [...]}, an empty list when the title is unknown.
$entries = [
    ['catalogue_id' => 'CAT-0001', 'title' => 'Dune', 'language' => 'English', 'subjects' => ['science fiction', 'ecology'], 'indexed_at' => '2026-01-05T09:12:00Z'],
    ['catalogue_id' => 'CAT-0002', 'title' => 'The Hobbit', 'language' => 'English', 'subjects' => ['fantasy', 'dragons'], 'indexed_at' => '2026-01-05T09:12:00Z'],
    ['catalogue_id' => 'CAT-0003', 'title' => 'Matilda', 'language' => 'English', 'subjects' => ["children's fiction", 'school'], 'indexed_at' => '2026-02-11T14:40:00Z'],
    ['catalogue_id' => 'CAT-0004', 'title' => 'The Little Prince', 'language' => 'French', 'subjects' => ['fable', 'friendship'], 'indexed_at' => '2026-02-11T14:40:00Z'],
    ['catalogue_id' => 'CAT-0006', 'title' => 'Frankenstein', 'language' => 'English', 'subjects' => ['gothic fiction', 'science fiction'], 'indexed_at' => '2026-03-02T08:05:00Z'],
];
$title = strtolower(trim($_GET['title'] ?? ''));
header('Content-Type: application/json');
echo json_encode(['results' => array_values(array_filter($entries, fn($e) => strtolower($e['title']) === $title))]);
