import { expect, test } from "bun:test";

import { durationText, greeting, isBlankNote, noteShareText, streak } from "./format";

test("greeting follows the time of day", () => {
  expect(greeting(9)).toBe("Good morning");
  expect(greeting(15)).toBe("Good afternoon");
  expect(greeting(21)).toBe("Good evening");
});

test("study time reads in hours and minutes", () => {
  expect(durationText(155)).toBe("2 h 35 min");
  expect(durationText(45)).toBe("45 min");
  expect(durationText(120)).toBe("2 h");
});

test("a habit run survives an unticked today and breaks on a missed day", () => {
  expect(streak([true, true, true, true, true, true, true], 5)).toBe(12);
  expect(streak([true, false, true, true, true, true, false], 0)).toBe(4);
  expect(streak([true, true, true, true, true, false, true], 9)).toBe(1);
});

test("a shared note carries its title, its text and the app's name", () => {
  expect(noteShareText({ title: " Heaps ", body: "Build in O(n).\n" })).toBe("Heaps\n\nBuild in O(n).\n\nShared from Studyspace");
  expect(noteShareText({ title: "", body: "Only text" })).toBe("Only text\n\nShared from Studyspace");
});

test("a note with only spaces counts as blank", () => {
  expect(isBlankNote({ title: "  ", body: "\n" })).toBe(true);
  expect(isBlankNote({ title: "", body: "x" })).toBe(false);
});
