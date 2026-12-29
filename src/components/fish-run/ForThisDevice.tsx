"use client";

import { useSyncExternalStore } from "react";
import { FishRunPlayer } from "./FishRunPlayer";
import { PhonePlayer } from "./phone/PhonePlayer";

/*
 * /fish-run/play is one address with two players: a phone or a tablet (the finger is the main
 * pointer) gets the touch version with its lighter build, everything else the computer's.
 */
export function ForThisDevice() {
  const touch = useSyncExternalStore<boolean | null>(
    () => () => {}, // (asked once: a running game is never swapped)
    () => window.matchMedia("(pointer: coarse)").matches,
    () => null,
  );
  if (touch === null) return <div style={{ position: "fixed", inset: 0, background: "#050922" }} />;
  return touch ? <PhonePlayer /> : <FishRunPlayer />;
}
