import { HeaderClockWeather } from "@/components/widgets/HeaderClockWeather";
import { CalendarGrid } from "@/components/widgets/CalendarGrid";
import { TodosList } from "@/components/widgets/TodosList";
import { GroceriesList } from "@/components/widgets/GroceriesList";
import { TrafficPanel } from "@/components/widgets/TrafficPanel";
import { HomeTempCard } from "@/components/widgets/HomeTempCard";
import { NowPlayingMusic } from "@/components/widgets/NowPlayingMusic";
import { GroceryComposer } from "@/components/widgets/GroceryComposer";
import { TodoComposer } from "@/components/widgets/TodoComposer";

export const dynamic = "force-dynamic";

export default function MobileDashboard() {
  return (
    <main className="min-h-dvh px-4 py-5 max-w-2xl mx-auto flex flex-col gap-4">
      <HeaderClockWeather compact />
      <CalendarGrid compact />
      <TodoComposer />
      <TodosList />
      <GroceryComposer />
      <GroceriesList />
      <TrafficPanel compact />
      <HomeTempCard interactive />
      <NowPlayingMusic interactive />
    </main>
  );
}
