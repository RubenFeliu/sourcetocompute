import Hero, { HomeNav } from "@/components/home/Hero";
import { Practice, GridTuning } from "@/components/home/Practice";
import { GridEpoch, CampusTeaser, Contact } from "@/components/home/Suite";

export default function Home() {
  return (
    <main>
      <HomeNav />
      <Hero />
      <Practice />
      <GridTuning />
      <GridEpoch />
      <CampusTeaser />
      <Contact />
    </main>
  );
}
