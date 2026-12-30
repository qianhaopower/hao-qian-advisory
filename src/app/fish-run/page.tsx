import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/site/Lang";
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
  ["Swim", "游", "W A S D", "Arrow keys", "Left stick"],
  ["Dash", "冲刺", "Space", "Enter", "A"],
  ["Fire (hold)", "开火（按住）", "F", "K", "X or right trigger"],
  ["Special", "大招", "G", "L", "Y or left trigger"],
  ["Next weapon", "换武器", "Q", "J", "B or right bumper"],
  ["Swim up", "往上游", "E", "U", "Left bumper"],
];

export default function FishRunPage() {
  return (
    <SiteShell current="/fish-run">
      <FishRunHero heading="h1" />
      <Container>
        <section className="grid grid-cols-1 gap-x-12 gap-y-4 pt-14 min-[900px]:grid-cols-[220px_1fr]">
          <div className="meta"><T en="The story" zh="故事" /></div>
          <div className="max-w-[640px] font-serif text-[19px] leading-[1.6] text-ink-2">
            <p data-l="zh" lang="zh-Hans">
              到了晚上，玩具都醒了。蚊子大王抓走了小魟鱼
              Stingy，他的朋友们跳出鱼缸去追：穿过客厅，沿着走廊，进厨房，出花园，再上楼。
            </p>
            <p data-l="en">
              At night the toys wake up, and King Mosquito flies off with
              Stingy, the little stingray. His friends jump out of the tank and
              go after him: through the living room, down the hallway, into the
              kitchen, out to the garden and up the stairs.
            </p>
            <p className="mt-4">
              <T
                en="The fish come from a real tank at home, and some of them are already in a book: "
                zh="这些鱼来自家里真的鱼缸，其中几条已经进了一本书："
              />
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
            <img key={s.src} src={s.src} alt={s.alt} width={1280} height={720} loading="lazy" className="block h-auto w-full rounded-[14px] border border-line" />
          ))}
        </section>

        <section className="mt-14 grid grid-cols-1 gap-x-12 gap-y-4 border-t border-line pt-6 min-[900px]:grid-cols-[220px_1fr]">
          <div className="meta"><T en="How to play" zh="怎么玩" /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] max-w-[760px] text-left text-[14.5px]">
              <thead>
                <tr className="meta border-b border-line !text-[11px]">
                  <th className="py-2 font-normal" aria-label="Action" />
                  <th className="py-2 font-normal"><T en="Player 1" zh="玩家 1" /></th>
                  <th className="py-2 font-normal"><T en="Player 2" zh="玩家 2" /></th>
                  <th className="py-2 font-normal"><T en="Controller" zh="手柄" /></th>
                </tr>
              </thead>
              <tbody>
                {KEYS.map(([what, zh, ...keys]) => (
                  <tr key={what} className="border-b border-hairline">
                    <th className="py-2.5 pr-4 font-normal text-ink-2"><T en={what} zh={zh} /></th>
                    {keys.map((k) => (
                      <td key={k} className="py-2.5 pr-4">{k}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 max-w-[640px] text-[14.5px] leading-[1.65] text-ink-2">
              <T
                en={`On a phone, one player: hold it sideways, steer with the left thumb, and press the buttons with the right one. It starts after about ${MB(phone.phone.packBytes + phone.wasmPackedBytes)} MB.`}
                zh={`手机上是单人玩：横着拿，左手拇指控制方向，右手按按钮。大约下载 ${MB(phone.phone.packBytes + phone.wasmPackedBytes)} MB 后开始。`}
              />
            </p>
            <p data-l="zh" lang="zh-Hans" className="mt-5 max-w-[640px] text-[14.5px] leading-[1.65] text-ink-2">
              电脑上用新一点的浏览器就能玩。大约下载 {MB(web.packBytes + web.wasmPackedBytes)} MB
              后开始；其它房间和过场动画约 {MB(web.laterBytes)} MB，边玩边下。进度存在这个浏览器里。不用注册，没有广告，游戏本身不收集任何信息（
              <Link href="/fish-run/privacy" className="text-accent hover:text-accent-deep">
                隐私说明
              </Link>
              ）。
            </p>
            <p data-l="en" className="mt-5 max-w-[640px] text-[14.5px] leading-[1.65] text-ink-2">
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
