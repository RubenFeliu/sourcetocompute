import Hero, { HomeNav } from "@/components/home/Hero";
import { Practice, GridTuning } from "@/components/home/Practice";
import { GridEpoch, CampusTeaser, ControlRoomTeaser, Contact } from "@/components/home/Suite";
import { ContactProvider } from "@/components/home/ContactModal";
import { Spine } from "@/components/home/Energize";

export default function Home() {
  return (
    <ContactProvider>
      <main className="grain">
        <HomeNav />
        <Spine />
        <Hero />
        <Practice />
        <GridTuning />
        <GridEpoch />
        <CampusTeaser />
        <ControlRoomTeaser />
        <Contact />
      </main>
    </ContactProvider>
  );
}
