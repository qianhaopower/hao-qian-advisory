import { redirect } from "next/navigation";

/** The touch version was tried at this address (29 Dec 2026); now it is what a phone gets at /fish-run/play. */
export default function FishRunPhoneTestPage() {
  redirect("/fish-run/play");
}
