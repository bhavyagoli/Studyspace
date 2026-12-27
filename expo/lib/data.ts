import type { SFSymbol } from "expo-symbols";

export interface Task {
  id: string;
  title: string;
  course: string;
  time: string;
  done: boolean;
}

export interface StudySession {
  id: string;
  subject: string;
  minutes: number;
  startedAt: string;
}

export interface Habit {
  id: string;
  name: string;
  symbol: SFSymbol;
  /** The last seven days, oldest first; the last entry is today. */
  week: boolean[];
  /** Days in a row before this week's window. */
  prior: number;
}

export interface Assignment {
  id: string;
  course: string;
  title: string;
  dueInDays: number;
  progress: number;
  submitted: boolean;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  /** Important notes lead the Today screen. */
  important: boolean;
  updatedAt: Date;
}

export const profile = {
  name: "Maya Patel",
  firstName: "Maya",
  initials: "MP",
  course: "BSc Computer Science, Year 2",
  email: "maya.patel@northfield.ac.uk",
};

export const sampleTasks: Task[] = [
  { id: "t1", title: "Review lecture 9 notes", course: "Linear Algebra", time: "8:30", done: true },
  { id: "t2", title: "Finish problem set 4, questions 1–6", course: "Data Structures", time: "10:00", done: true },
  { id: "t3", title: "Email Dr. Okafor about lab slot", course: "Operating Systems", time: "11:15", done: true },
  { id: "t4", title: "Read chapter 7: Graph traversal", course: "Data Structures", time: "13:00", done: true },
  { id: "t5", title: "Draft essay outline", course: "Ethics in Computing", time: "15:30", done: false },
  { id: "t6", title: "Group call: database project", course: "Databases", time: "17:00", done: false },
  { id: "t7", title: "Flashcards: eigenvalues", course: "Linear Algebra", time: "20:00", done: false },
];

export const sampleSessions: StudySession[] = [
  { id: "s1", subject: "Linear Algebra", minutes: 50, startedAt: "8:40" },
  { id: "s2", subject: "Data Structures", minutes: 45, startedAt: "10:05" },
  { id: "s3", subject: "Data Structures", minutes: 60, startedAt: "13:10" },
];

/** Minutes studied on each of the six days before today, oldest first. */
export const pastWeekMinutes = [190, 0, 140, 215, 95, 170];

export const sampleHabits: Habit[] = [
  { id: "h1", name: "Review lecture notes", symbol: "note.text", week: [true, true, true, true, true, true, true], prior: 5 },
  { id: "h2", name: "Read 20 pages", symbol: "book", week: [true, false, true, true, true, true, false], prior: 0 },
  { id: "h3", name: "Drink 2 litres of water", symbol: "drop", week: [true, true, false, true, true, true, true], prior: 0 },
  { id: "h4", name: "Walk 30 minutes", symbol: "figure.walk", week: [false, true, true, false, true, true, false], prior: 0 },
  { id: "h5", name: "In bed by 11", symbol: "moon.zzz", week: [true, true, false, false, true, false, false], prior: 0 },
];

export const sampleAssignments: Assignment[] = [
  { id: "a1", course: "Data Structures", title: "Problem set 4: Trees and heaps", dueInDays: 1, progress: 0.7, submitted: false },
  { id: "a2", course: "Ethics in Computing", title: "Essay: Bias in recommender systems", dueInDays: 3, progress: 0.25, submitted: false },
  { id: "a3", course: "Databases", title: "Group project: schema design", dueInDays: 6, progress: 0.45, submitted: false },
  { id: "a4", course: "Operating Systems", title: "Lab report 3: Scheduling", dueInDays: 9, progress: 0.1, submitted: false },
  { id: "a5", course: "Linear Algebra", title: "Quiz 2 corrections", dueInDays: 13, progress: 0, submitted: false },
  { id: "a6", course: "Linear Algebra", title: "Worksheet 5: Determinants", dueInDays: -2, progress: 1, submitted: true },
  { id: "a7", course: "Databases", title: "SQL exercises, set B", dueInDays: -5, progress: 1, submitted: true },
];

function daysAgo(days: number, hour: number, minute: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export const sampleNotes: Note[] = [
  {
    id: "n1",
    title: "Eigenvalues: what to remember",
    body: "Solve det(A − λI) = 0 for λ, then (A − λI)v = 0 for each eigenvector.\n\nTrace = sum of eigenvalues, determinant = their product. Quick check for every answer.\n\nSymmetric matrices always have real eigenvalues.",
    important: true,
    updatedAt: daysAgo(0, 9, 20),
  },
  {
    id: "n2",
    title: "Essay plan: bias in recommender systems",
    body: "1. Where bias comes from: training data, feedback loops, popularity.\n2. Case study: music streaming and new artists.\n3. What designers can do: audits, diverse ranking.\n\nAsk Dr. Reyes whether 1,500 words includes references.",
    important: true,
    updatedAt: daysAgo(1, 18, 5),
  },
  {
    id: "n3",
    title: "Database project: who does what",
    body: "Jonas: ER diagram\nPriya: sample data and queries\nMe: normalisation write-up, slides 4 to 7\n\nNext call Thursday 17:00. Bring the 3NF version.",
    important: true,
    updatedAt: daysAgo(2, 17, 40),
  },
  {
    id: "n4",
    title: "Heaps vs binary search trees",
    body: "Heap: parent ≥ children, fast max, no ordering between siblings.\nBST: left < node < right, in-order walk is sorted.\n\nBuild a heap in O(n), not O(n log n).",
    important: false,
    updatedAt: daysAgo(4, 11, 15),
  },
  {
    id: "n5",
    title: "Questions for OS lab",
    body: "Why does round robin with a tiny quantum hurt throughput?\nIs our scheduler meant to handle I/O-bound jobs?",
    important: false,
    updatedAt: daysAgo(6, 14, 30),
  },
];
