// Pure helpers for what the screens say; no react-native imports, so `bun test` can cover them.

export function greeting(hour: number): string {
  if (hour < 5) return "Good evening";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function splitMinutes(total: number): { hours: number; minutes: number } {
  const whole = Math.max(0, Math.round(total));
  return { hours: Math.floor(whole / 60), minutes: whole % 60 };
}

export function durationText(total: number): string {
  const { hours, minutes } = splitMinutes(total);
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

/** Days in a row up to today; an unticked today does not break the run. */
export function streak(week: boolean[], prior: number): number {
  const days = week[week.length - 1] ? week : week.slice(0, -1);
  let run = 0;
  for (let i = days.length - 1; i >= 0 && days[i]; i--) run++;
  return run === days.length ? run + prior : run;
}

export function dueDate(dueInDays: number, today: Date): Date {
  const d = new Date(today);
  d.setDate(d.getDate() + dueInDays);
  return d;
}

export function dueLabel(dueInDays: number, today: Date): string {
  if (dueInDays === 0) return "Due today";
  if (dueInDays === 1) return "Due tomorrow";
  const date = dueDate(dueInDays, today).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return dueInDays < 0 ? `Was due ${date}` : `Due ${date}`;
}

export function isBlankNote(note: { title: string; body: string }): boolean {
  return note.title.trim() === "" && note.body.trim() === "";
}

/** What a friend receives: the title, the note, and where it came from. */
export function noteShareText(note: { title: string; body: string }): string {
  return [note.title.trim(), note.body.trim(), "Shared from Studyspace"].filter(Boolean).join("\n\n");
}

export function editedLabel(date: Date, now: Date): string {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(now) - day(date)) / 86_400_000);
  if (days <= 0) return "Edited today";
  if (days === 1) return "Edited yesterday";
  return `Edited ${date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`;
}
