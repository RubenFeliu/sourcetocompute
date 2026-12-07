import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Control Room Design Studio — S2C · Source to Compute",
  description:
    "Walk a 3D utility control room: the operator's screens (alarms, smart alarms, OMS, schematic, geographic, incidents), dispatch comms, KVM and the video wall, for transmission or distribution — and what S2C delivers for each.",
};

export default function ControlRoomLayout({ children }: { children: React.ReactNode }) {
  return children;
}
