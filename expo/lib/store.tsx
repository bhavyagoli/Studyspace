import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SFSymbol } from "expo-symbols";

import { supabase } from "./supabase";
import { isBlankNote } from "./format";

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

export interface Profile {
  name: string;
  firstName: string;
  initials: string;
  course: string;
  email: string;
}

interface Store {
  tasks: Task[];
  sessions: StudySession[];
  habits: Habit[];
  assignments: Assignment[];
  /** Newest edit first. */
  notes: Note[];
  profile: Profile | null;
  goalHours: number;
  focusMinutes: number;
  pastWeekMinutes: number[];
  studiedToday: number;
  loading: boolean;
  toggleTask: (id: string) => void;
  toggleHabit: (id: string) => void;
  setSubmitted: (id: string, submitted: boolean) => void;
  addSession: (minutes: number) => void;
  setGoalHours: (hours: number) => void;
  setFocusMinutes: (minutes: number) => void;
  /** Starts an empty note and returns its id. */
  addNote: () => string;
  updateNote: (id: string, patch: Partial<Pick<Note, "title" | "body" | "important">>) => void;
  deleteNote: (id: string) => void;
  restoreNote: (note: Note) => void;
  /** Drops notes that were opened and left empty. */
  discardBlankNotes: () => void;
  /** Saves editable profile fields; initials and first name follow the name. Returns success. */
  updateProfile: (patch: Partial<Pick<Profile, "name" | "course" | "email">>) => Promise<boolean>;
}

const StoreContext = createContext<Store | null>(null);

function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

// All data lives in the database; local state is a mirror that writes through on every change.
export function StoreProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [goalHours, setGoalHoursState] = useState(4);
  const [focusMinutes, setFocusMinutesState] = useState(25);
  const [pastWeekMinutes, setPastWeekMinutes] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [profileQ, settingsQ, tasksQ, sessionsQ, habitsQ, assignmentsQ, notesQ] = await Promise.all([
        supabase.from("profile").select("*").eq("id", "profile").maybeSingle(),
        supabase.from("settings").select("*").eq("id", "main").maybeSingle(),
        supabase.from("tasks").select("*").order("time"),
        supabase.from("study_sessions").select("*").order("started_at", { ascending: false }),
        supabase.from("habits").select("*").order("id"),
        supabase.from("assignments").select("*").order("due_in_days"),
        supabase.from("notes").select("*").order("updated_at", { ascending: false }),
      ]);
      if (cancelled) return;
      const rows = tasksQ.data;
      if (rows) setTasks(rows.map((r) => ({ id: r.id, title: r.title, course: r.course, time: r.time, done: r.done })));
      const sessionRows = sessionsQ.data;
      if (sessionRows)
        setSessions(sessionRows.map((r) => ({ id: r.id, subject: r.subject, minutes: r.minutes, startedAt: r.started_at })));
      const habitRows = habitsQ.data;
      if (habitRows)
        setHabits(
          habitRows.map((r) => ({
            id: r.id,
            name: r.name,
            symbol: r.symbol as SFSymbol,
            week: r.week ?? [],
            prior: r.prior,
          })),
        );
      const assignmentRows = assignmentsQ.data;
      if (assignmentRows)
        setAssignments(
          assignmentRows.map((r) => ({
            id: r.id,
            course: r.course,
            title: r.title,
            dueInDays: r.due_in_days,
            progress: r.progress,
            submitted: r.submitted,
          })),
        );
      const noteRows = notesQ.data;
      if (noteRows)
        setNotes(
          noteRows.map((r) => ({
            id: r.id,
            title: r.title,
            body: r.body,
            important: r.important,
            updatedAt: new Date(r.updated_at),
          })),
        );
      const p = profileQ.data;
      if (p)
        setProfile({ name: p.name, firstName: p.first_name, initials: p.initials, course: p.course, email: p.email });
      const s = settingsQ.data;
      if (s) {
        setGoalHoursState(s.goal_hours);
        setFocusMinutesState(s.focus_minutes);
        setPastWeekMinutes(s.past_week_minutes ?? []);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((list) => {
      const next = list.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      const changed = next.find((t) => t.id === id);
      if (changed) void supabase.from("tasks").update({ done: changed.done }).eq("id", id);
      return next;
    });
  }, []);

  const toggleHabit = useCallback((id: string) => {
    setHabits((list) => {
      const next = list.map((h) =>
        h.id === id ? { ...h, week: h.week.map((d, i) => (i === h.week.length - 1 ? !d : d)) } : h,
      );
      const changed = next.find((h) => h.id === id);
      if (changed) void supabase.from("habits").update({ week: changed.week }).eq("id", id);
      return next;
    });
  }, []);

  const setSubmitted = useCallback((id: string, submitted: boolean) => {
    setAssignments((list) => {
      const next = list.map((a) => (a.id === id ? { ...a, submitted } : a));
      void supabase.from("assignments").update({ submitted }).eq("id", id);
      return next;
    });
  }, []);

  const addSession = useCallback((minutes: number) => {
    const now = new Date();
    const startedAt = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    const id = `s${Date.now()}`;
    setSessions((list) => {
      void supabase.from("study_sessions").insert({ id, subject: "Focus session", minutes, started_at: startedAt });
      return [{ id, subject: "Focus session", minutes, startedAt }, ...list];
    });
  }, []);

  const setGoalHours = useCallback((hours: number) => {
    setGoalHoursState(hours);
    void supabase.from("settings").update({ goal_hours: hours }).eq("id", "main");
  }, []);

  const setFocusMinutes = useCallback((minutes: number) => {
    setFocusMinutesState(minutes);
    void supabase.from("settings").update({ focus_minutes: minutes }).eq("id", "main");
  }, []);

  const addNote = useCallback(() => {
    const id = `n${Date.now()}`;
    const updatedAt = new Date();
    setNotes((list) => {
      void supabase.from("notes").insert({ id, title: "", body: "", important: false, updated_at: updatedAt.toISOString() });
      return [{ id, title: "", body: "", important: false, updatedAt }, ...list];
    });
    return id;
  }, []);

  const updateNote = useCallback((id: string, patch: Partial<Pick<Note, "title" | "body" | "important">>) => {
    setNotes((list) => {
      const updatedAt = new Date();
      const next = list.map((n) => (n.id === id ? { ...n, ...patch, updatedAt } : n));
      void supabase.from("notes").update({ ...patch, updated_at: updatedAt.toISOString() }).eq("id", id);
      return next;
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((list) => {
      void supabase.from("notes").delete().eq("id", id);
      return list.filter((n) => n.id !== id);
    });
  }, []);

  const restoreNote = useCallback((note: Note) => {
    setNotes((list) => {
      if (list.some((n) => n.id === note.id)) return list;
      void supabase.from("notes").upsert({
        id: note.id,
        title: note.title,
        body: note.body,
        important: note.important,
        updated_at: note.updatedAt.toISOString(),
      });
      return [...list, note];
    });
  }, []);

  const discardBlankNotes = useCallback(() => {
    setNotes((list) => {
      const blanks = list.filter(isBlankNote);
      if (!blanks.length) return list;
      void supabase.from("notes").delete().in("id", blanks.map((n) => n.id));
      return list.filter((n) => !isBlankNote(n));
    });
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<Profile, "name" | "course" | "email">>) => {
      const name = (patch.name ?? profile?.name ?? "").trim();
      const row = {
        name,
        first_name: firstNameOf(name),
        initials: initialsOf(name),
        course: (patch.course ?? profile?.course ?? "").trim(),
        email: (patch.email ?? profile?.email ?? "").trim(),
      };
      const { error } = await supabase.from("profile").update(row).eq("id", "profile");
      if (error) return false;
      setProfile({ ...row, firstName: row.first_name, initials: row.initials });
      return true;
    },
    [profile],
  );

  const sortedNotes = useMemo(() => [...notes].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()), [notes]);

  const value = useMemo<Store>(
    () => ({
      tasks,
      sessions,
      habits,
      assignments,
      notes: sortedNotes,
      profile,
      goalHours,
      focusMinutes,
      pastWeekMinutes,
      studiedToday: sessions.reduce((sum, s) => sum + s.minutes, 0),
      loading,
      toggleTask,
      toggleHabit,
      setSubmitted,
      addSession,
      setGoalHours,
      setFocusMinutes,
      addNote,
      updateNote,
      deleteNote,
      restoreNote,
      discardBlankNotes,
      updateProfile,
    }),
    [
      tasks,
      sessions,
      habits,
      assignments,
      sortedNotes,
      profile,
      goalHours,
      focusMinutes,
      pastWeekMinutes,
      loading,
      toggleTask,
      toggleHabit,
      setSubmitted,
      addSession,
      setGoalHours,
      setFocusMinutes,
      addNote,
      updateNote,
      deleteNote,
      restoreNote,
      discardBlankNotes,
      updateProfile,
    ],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
