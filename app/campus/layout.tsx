import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "3D AI Campus Digital Twin — S2C · Source to Compute",
  description:
    "Walk a conceptual behind-the-meter AI data center campus in 3D: generation, storage, switchyard, controls and seven operating scenarios, from energy source to compute.",
};

export default function CampusLayout({ children }: { children: React.ReactNode }) {
  return children;
}
