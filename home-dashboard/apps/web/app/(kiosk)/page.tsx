import { HeaderClockWeather } from "@/components/widgets/HeaderClockWeather";
import { CalendarGrid } from "@/components/widgets/CalendarGrid";
import { TrafficPanel } from "@/components/widgets/TrafficPanel";
import { TodosList } from "@/components/widgets/TodosList";
import { GroceriesList } from "@/components/widgets/GroceriesList";
import { NowPlayingMusic } from "@/components/widgets/NowPlayingMusic";
import { HomeTempCard } from "@/components/widgets/HomeTempCard";
import { AmbientPhoto } from "@/components/widgets/AmbientPhoto";
import { VoiceBanner } from "@/components/widgets/VoiceBanner";

export const dynamic = "force-dynamic";

export default function KioskDashboard() {
  return (
    <div className="grid h-full gap-6 grid-cols-12 grid-rows-[auto_1fr_auto] fade-in">
      <header className="col-span-12">
        <HeaderClockWeather />
      </header>

      <section className="col-span-7 row-span-1 grid grid-rows-[1fr_auto] gap-6 min-h-0">
        <CalendarGrid />
        <TrafficPanel />
      </section>

      <section className="col-span-5 row-span-1 grid grid-rows-2 gap-6 min-h-0">
        <TodosList />
        <GroceriesList />
      </section>

      <footer className="col-span-12 grid grid-cols-12 gap-6">
        <div className="col-span-5"><NowPlayingMusic /></div>
        <div className="col-span-3"><HomeTempCard /></div>
        <div className="col-span-4"><AmbientPhoto /></div>
      </footer>

      <VoiceBanner />
    </div>
  );
}
