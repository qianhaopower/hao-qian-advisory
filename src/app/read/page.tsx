import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell, Container, Kicker, PageTitle, Chip } from "@/components/site/Chrome";
import { T } from "@/components/site/Lang";
import { RandomTheory } from "@/components/site/RandomTheory";
import { BOOKS } from "@/content/books";
import { getEssays } from "@/lib/essays";

export const metadata: Metadata = {
  title: "Read",
  description:
    "Hao Qian's books — Friends Intelligence and Fish Fun — and the 52 Working Theory essays, in one place.",
};

/* The Read door (2026-12-30): books and essays behind one door. /books and
 * /writing keep their own pages and addresses; this is the way in. */
export default function ReadPage() {
  const essays = getEssays();
  const published = BOOKS.filter((b) => b.status === "published");
  const planned = BOOKS.filter((b) => b.status !== "published");
  const latest = essays.slice(0, 3);

  return (
    <SiteShell current="/read">
      <Container>
        <section className="pt-8 min-[900px]:pt-12">
          <Kicker>
            <T
              en={`${published.length} books · ${essays.length} essays`}
              zh={`${published.length} 本书 · ${essays.length} 篇文章`}
            />
          </Kicker>
          <PageTitle>
            <T en="Books and essays." zh="书和文章。" />
          </PageTitle>
        </section>

        <div className="mt-8 grid grid-cols-1 gap-[14px] min-[1000px]:grid-cols-2 min-[1000px]:gap-5">
          {published.map((book, i) => (
            <Link
              key={book.slug}
              href={`/books/${book.slug}`}
              className={`tile flex gap-5 rounded-[28px] p-5 text-tile-ink min-[900px]:p-8 ${
                i % 2 === 0 ? "bg-mint" : "bg-sky"
              }`}
            >
              {book.cover && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={book.cover.src}
                  alt={book.cover.alt}
                  className="block w-[110px] flex-none self-center rounded-[6px] border-[3px] border-tile-ink shadow-[0_6px_0_var(--tile-ink)] min-[900px]:w-[150px]"
                  loading="lazy"
                />
              )}
              <div className="flex min-w-0 flex-col gap-3">
                <Chip glyph="书">
                  <T en="Book" zh="书" />
                </Chip>
                <h2 className="display text-[26px] leading-[1.08] min-[900px]:text-[32px]">
                  {book.title}
                </h2>
                <p className="text-[15px] leading-[1.5]">{book.oneLiner}</p>
                <span className="btn mt-auto self-start">
                  <T en="Open the book" zh="打开这本书" />
                </span>
              </div>
            </Link>
          ))}

          <section className="flex flex-col gap-4 rounded-[28px] bg-sun p-5 text-tile-ink min-[900px]:p-8 min-[1000px]:col-span-2">
            <Chip glyph="文">
              <T en="Essays" zh="文章" />
            </Chip>
            <h2 className="display text-[30px] leading-[1.05] min-[900px]:text-[40px]">
              Working Theory
            </h2>
            <p className="max-w-[640px] text-[16px] leading-[1.5]">
              <T
                en={`${essays.length} short essays on AI, engineering and leading teams. January to July 2026, complete.`}
                zh={`${essays.length} 篇短文，讲 AI、工程和带团队。2026 年 1 月到 7 月，已写完。原文是英文。`}
              />
            </p>
            <ul className="flex flex-col gap-1">
              {latest.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/writing/${e.slug}`}
                    className="inline-flex min-h-[44px] items-center font-serif text-[19px] underline decoration-[rgba(27,26,23,0.35)] underline-offset-4 hover:decoration-tile-ink"
                  >
                    № {e.no} · {e.title}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/writing" className="btn">
                <T en={`All ${essays.length} essays`} zh={`全部 ${essays.length} 篇`} />
              </Link>
              <RandomTheory slugs={essays.map((e) => e.slug)} />
            </div>
          </section>
        </div>

        {planned.length > 0 && (
          <p className="mt-8 text-[15px] text-ink-2">
            <T en="Planned, not started: " zh="计划中，还没动笔：" />
            {planned.map((b, i) => (
              <span key={b.slug}>
                {i > 0 && ", "}
                <Link href={`/books/${b.slug}`} className="underline underline-offset-4 hover:text-ink">
                  {b.title}
                </Link>
              </span>
            ))}
            {" · "}
            <Link href="/books" className="underline underline-offset-4 hover:text-ink">
              <T en="The whole shelf" zh="整个书架" />
            </Link>
          </p>
        )}
      </Container>
    </SiteShell>
  );
}
