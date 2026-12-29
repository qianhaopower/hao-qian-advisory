import type { Metadata } from "next";
import Link from "next/link";
import web from "@/content/fish-run-web.json";
import phone from "@/content/fish-run-phone.json";
import { SiteShell, Container } from "@/components/site/Chrome";
import { FishRunHero } from "@/components/fish-run/FishRunHero";

const MB = (n: number) => Math.round(n / 1e6);

const DESCRIPTION =
  "A 3D adventure in your browser: seven pet fish leave the tank and swim through the house at night to bring their friend back. Free, one or two players.";

export const metadata: Metadata = {
  title: "Fish Run",
  description: DESCRIPTION,
  openGraph: {
    title: "Fish Run: play it in your browser",
    description: DESCRIPTION,
    url: "https://haoqian.co/fish-run",
    images: [{ url: "/fish-run/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

const SHOTS = [
  { src: "/fish-run/shot-living-room.webp", alt: "Zoey the zebra danio faces Rocky, the robot vacuum cleaner, in the dark living room" },
  { src: "/fish-run/shot-hallway.webp", alt: "Two fish swim down the long hallway" },
  { src: "/fish-run/shot-garden.webp", alt: "Two fish over the lawn, along the hedge in the garden" },
  { src: "/fish-run/shot-upstairs.webp", alt: "Two fish in the upstairs corridor at night" },
];

const KEYS = [
  ["Swim", "W A S D", "Arrow keys", "Left stick"],
  ["Dash", "Space", "Enter", "A"],
  ["Fire (hold)", "F", "K", "X or right trigger"],
  ["Special", "G", "L", "Y or left trigger"],
  ["Next weapon", "Q", "J", "B or right bumper"],
  ["Swim up", "E", "U", "Left bumper"],
];

export default function FishRunPage() {
  return (
    <SiteShell current="/fish-run">
      <FishRunHero heading="h1" />
      <Container>
        <section className="grid grid-cols-1 gap-x-12 gap-y-4 pt-14 min-[900px]:grid-cols-[220px_1fr]">
          <div className="meta">The story</div>
          <div className="max-w-[640px] font-serif text-[19px] leading-[1.6] text-ink-2">
            <p>
              At night the toys wake up, and King Mosquito flies off with
              Stingy, the little stingray. His friends jump out of the tank and
              go after him: through the living room, down the hallway, into the
              kitchen, out to the garden and up the stairs.
            </p>
            <p className="mt-4">
              The fish come from a real tank at home, and some of them are
              already in a book:{" "}
              <Link href="/books/fish-fun" className="text-accent transition-colors duration-[250ms] hover:text-accent-deep">
                Fish Fun
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="mt-14 grid grid-cols-1 gap-5 min-[700px]:grid-cols-2">
          {SHOTS.map((s) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s.src} src={s.src} alt={s.alt} width={1280} height={720} loading="lazy" className="block h-auto w-full rounded-[2px] border border-line" />
          ))}
        </section>

        <section className="mt-14 grid grid-cols-1 gap-x-12 gap-y-4 border-t border-line pt-6 min-[900px]:grid-cols-[220px_1fr]">
          <div className="meta">How to play</div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] max-w-[760px] text-left text-[14.5px]">
              <thead>
                <tr className="meta border-b border-line !text-[11px]">
                  <th className="py-2 font-normal" aria-label="Action" />
                  <th className="py-2 font-normal">Player 1</th>
                  <th className="py-2 font-normal">Player 2</th>
                  <th className="py-2 font-normal">Controller</th>
                </tr>
              </thead>
              <tbody>
                {KEYS.map(([what, ...keys]) => (
                  <tr key={what} className="border-b border-hairline">
                    <th className="py-2.5 pr-4 font-normal text-ink-2">{what}</th>
                    {keys.map((k) => (
                      <td key={k} className="py-2.5 pr-4">{k}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 max-w-[640px] text-[14.5px] leading-[1.65] text-ink-2">
              On a phone, one player: hold it sideways, steer with the left
              thumb, and press the buttons with the right one. It starts after
              about {MB(phone.phone.packBytes + phone.wasmPackedBytes)} MB.
            </p>
            <p className="mt-5 max-w-[640px] text-[14.5px] leading-[1.65] text-ink-2">
              On a computer it runs in a current browser. The game
              starts after about {MB(web.packBytes + web.wasmPackedBytes)} MB; the
              other rooms and the films, about {MB(web.laterBytes)} MB, come while
              you play. Your game is saved in that browser. No
              account, no ads, and the game itself collects nothing (
              <Link href="/fish-run/privacy" className="text-accent hover:text-accent-deep">
                privacy
              </Link>
              ).
            </p>
          </div>
        </section>
      </Container>
    </SiteShell>
  );
}
