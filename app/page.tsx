import React from "react";
import { getAppState } from "@/db/repository";
import { HabitTrackerApp } from "@/components/HabitTrackerApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialState = await getAppState();
  return <HabitTrackerApp initialState={initialState} />;
}
