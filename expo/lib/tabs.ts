import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
}

// The one list both tab layouts read, so the phones and Quick view cannot drift apart.
export const tabs: AppTab[] = [
  { name: "index", title: "Today", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "tasks", title: "Tasks", sf: { default: "checklist", selected: "checklist" }, md: "checklist" },
  { name: "timer", title: "Timer", sf: { default: "timer", selected: "timer" }, md: "timer" },
  { name: "habits", title: "Habits", sf: { default: "flame", selected: "flame.fill" }, md: "local_fire_department" },
  { name: "assignments", title: "Assignments", sf: { default: "doc.text", selected: "doc.text.fill" }, md: "description" },
];
