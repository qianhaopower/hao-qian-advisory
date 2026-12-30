import Link from "next/link";
import { FishRunHero } from "@/components/fish-run/FishRunHero";
import { SiteShell, Container, Chip } from "@/components/site/Chrome";
import { T } from "@/components/site/Lang";
import { TodayTile } from "@/components/site/TodayTile";
import { MORE_ROOMS } from "@/content/site";
import { BOOKS } from "@/content/books";
import { pieces as balloonPieces } from "@/content/balloon-pieces";
import {
  getLatestEpisodes,
  getLiveSeries,
  getPublishedEpisodes,
  getPublishedEpisodesBySeries,
  getSeries,
} from "@/lib/videos";
import { getEssays } from "@/lib/essays";
import { getDeck } from "@/lib/today";

/* The home page, rebuilt 2026-12-30 (Hao: the site had grown messy — long
 * paragraphs and link lists nobody reads, a quiet white page made for essays
 * that now holds a game, films and a daily card; "重构重构").
 *
 * One screen of tiles, sorted by what a visitor can do: play, do today's
 * card, watch, read — then the balloons, the piano and who made it. Every
 * number is computed. The star chart that used to sit here has its own room
 * at /map; nothing was thrown away. History: 2026-09-21 "a book, a piano and
 * balloons on the street"; 2026-11-09 the living shelves first; 2026-12-28
 * the game opens the page. */
export default function HomePage() {
  const book = BOOKS.find((b) => b.slug === "friends-intelligence")!;
  const booksOut = BOOKS.filter((b) => b.status === "published").length;
  const essays = getEssays().length;
  const films = getPublishedEpisodes().length;
  const latest = getLatestEpisodes(4);
  const deck = getDeck();
  const pianoFilms = getLiveSeries().some((s) => s.id === "piano")
    ? getPublishedEpisodesBySeries("piano").length
    : 0;

  const photoTile =
    "tile relative flex h-[200px] overflow-hidden rounded-[28px] bg-[#26324A] text-white min-[1000px]:h-[280px]";

  return (
    <SiteShell current="/">
      <Container>
        <section className="pb-6 pt-3 min-[900px]:pb-9 min-[900px]:pt-7">
          <h1 className="display text-[40px] leading-none min-[900px]:text-[76px]">
            <T en="Hi, I’m Hao." zh="嗨，我是 Hao。" />{" "}
            <br className="min-[900px]:hidden" />
            <T en="Pick one." zh="挑一个玩。" />
          </h1>
          <p className="mt-3 text-[17px] leading-[1.4] text-ink-2 min-[900px]:text-[22px]">
            <T
              en={`A game, ${films} short films, a card a day, ${booksOut} books, and balloons on the street.`}
              zh={`一个游戏、${films} 条视频、每天一张小卡片、${booksOut} 本书，还有街头的气球。`}
            />
          </p>
        </section>

        <div className="grid grid-cols-1 gap-[14px] min-[1000px]:grid-cols-12 min-[1000px]:gap-5">
          {/* 玩 Play */}
          <div className="relative min-h-[380px] min-[1000px]:col-span-8 min-[1000px]:min-h-[460px]">
            <FishRunHero tile />
            <span className="pointer-events-none absolute left-5 top-5 min-[900px]:left-7 min-[900px]:top-7">
              <Chip glyph="玩" className="bg-sun text-tile-ink">
                <T en="Play" zh="游戏" />
              </Chip>
            </span>
          </div>

          {/* 做 Today */}
          {deck.length > 0 && (
            <div className="min-[1000px]:col-span-4">
              <TodayTile deck={deck} />
            </div>
          )}

          {/* 看 Watch */}
          <section className="flex flex-col gap-[18px] rounded-[28px] bg-coral p-5 text-tile-ink min-[900px]:p-8 min-[1000px]:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Chip glyph="看">
                <T en="Watch" zh="视频" />
              </Chip>
              <div className="text-[15px] font-semibold">
                <T en={`${films} films · 中文 + English`} zh={`${films} 条视频 · 中文 + 英文`} />
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-3 min-[700px]:grid-cols-4 min-[1000px]:gap-4">
              {latest.map((e) => {
                const series = getSeries(e);
                return (
                  <li key={e.slug}>
                    <Link href={`/videos/${e.slug}`} className="tile flex flex-col gap-2">
                      {e.poster && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={e.poster}
                          alt={`${e.titleEn ?? e.title} — poster`}
                          className="block aspect-[4/5] w-full rounded-[16px] object-cover object-[50%_40%]"
                          loading="lazy"
                        />
                      )}
                      <span className="text-[13px] font-semibold">
                        {series.name} · {e.sequence}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/videos" className="btn self-start">
              <T en="All films" zh="全部视频" />
            </Link>
          </section>

          {/* 读 Read */}
          <Link
            href="/read"
            className="tile flex flex-col gap-[18px] rounded-[28px] bg-mint p-5 text-tile-ink min-[900px]:p-8 min-[1000px]:col-span-4"
          >
            <Chip glyph="读">
              <T en="Read" zh="书和文章" />
            </Chip>
            <div className="flex flex-1 items-center gap-[18px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={book.cover!.src}
                alt={book.cover!.alt}
                className="block w-[120px] flex-none rotate-3 rounded-[6px] border-[3px] border-tile-ink shadow-[0_6px_0_var(--tile-ink)] min-[900px]:w-[150px]"
                loading="lazy"
              />
              <div className="flex flex-col gap-2">
                <div className="display text-[26px] leading-[1.1]">{book.title}</div>
                <div className="text-[15px] leading-[1.45]">
                  <T en={`${booksOut} books`} zh={`${booksOut} 本书`} />
                  <br />
                  <T en={`${essays} essays`} zh={`${essays} 篇文章（英文）`} />
                </div>
              </div>
            </div>
            <span className="btn self-start">
              <T en="Books & essays" zh="书和文章" />
            </span>
          </Link>

          {/* 气球 + 琴 */}
          <div className="grid grid-cols-2 gap-3 min-[1000px]:col-span-8 min-[1000px]:gap-5">
            <Link href="/balloons" className={photoTile}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/projects/balloons/street-2.jpg"
                alt="Hao at his balloon stand at a Melbourne street market"
                className="absolute inset-0 h-full w-full object-cover object-[28%_50%]"
                loading="lazy"
              />
              <span className="absolute inset-0 bg-[rgba(10,12,24,0.38)]" />
              <span className="relative flex w-full flex-col p-4 min-[1000px]:p-7">
                <Chip className="bg-white text-tile-ink">
                  <T en="Balloons" zh="气球" />
                </Chip>
                <span className="flex-1" />
                <span className="display text-[22px] leading-[1.1] [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] min-[1000px]:text-[30px]">
                  Little Wow<span className="hidden min-[700px]:inline"> Balloons</span>
                </span>
                <span className="mt-1.5 text-[13px] [text-shadow:0_1px_6px_rgba(0,0,0,0.7)] min-[1000px]:text-[15px]">
                  <T
                    en={`${balloonPieces.length} pieces to look at`}
                    zh={`${balloonPieces.length} 件作品`}
                  />
                </span>
              </span>
            </Link>
            <Link href={pianoFilms > 0 ? "/videos#piano" : "/about"} className={photoTile}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home/at-the-piano.jpg"
                alt="Hao playing his upright piano"
                className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
                loading="lazy"
              />
              <span className="absolute inset-0 bg-[rgba(10,12,24,0.38)]" />
              <span className="relative flex w-full flex-col p-4 min-[1000px]:p-7">
                <Chip className="bg-white text-tile-ink">
                  <T en="Piano" zh="钢琴" />
                </Chip>
                <span className="flex-1" />
                <span className="display text-[22px] leading-[1.1] [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] min-[1000px]:text-[30px]">
                  <T en="At the piano" zh="弹琴" />
                </span>
                {pianoFilms > 0 && (
                  <span className="mt-1.5 text-[13px] [text-shadow:0_1px_6px_rgba(0,0,0,0.7)] min-[1000px]:text-[15px]">
                    <T
                      en={`${pianoFilms} film${pianoFilms === 1 ? "" : "s"} so far`}
                      zh={`目前 ${pianoFilms} 条`}
                    />
                  </span>
                )}
              </span>
            </Link>
          </div>

          {/* 我 About */}
          <section className="flex flex-col gap-4 rounded-[28px] bg-surface p-5 min-[900px]:p-7 min-[1000px]:col-span-4">
            <Chip glyph="我" className="bg-lilac text-tile-ink">
              <T en="About" zh="关于" />
            </Chip>
            <p className="text-[16px] leading-[1.5] text-ink-2">
              <T
                en="I lead software engineering teams on weekdays. Melbourne."
                zh="平时带软件工程团队，住在墨尔本。"
              />
            </p>
            <div className="flex flex-wrap gap-2.5">
              {[{ href: "/about", en: "About me", zh: "关于我" }, ...MORE_ROOMS.filter((r) => r.href !== "/balloons")].map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  className="inline-flex min-h-[44px] items-center rounded-full border-2 border-ink px-4 text-[15px] font-semibold transition-colors duration-[250ms] hover:bg-ink hover:text-paper"
                >
                  <T en={r.en} zh={r.zh} />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </Container>
    </SiteShell>
  );
}
