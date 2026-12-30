import type { Metadata } from "next";
import { SiteShell, Container, Kicker, PageTitle } from "@/components/site/Chrome";
import { HiddenPiano } from "@/components/site/HiddenPiano";
import { MORE_ROOMS, SITE } from "@/content/site";
import Link from "next/link";
import { T } from "@/components/site/Lang";

export const metadata: Metadata = {
  title: "About",
  description:
    "Who Hao Qian is, why he builds, and what this library is for.",
};

const TIMELINE: { year: string; text: string; now?: boolean }[] = [
  {
    year: "2026",
    text: "On camera, in two languages: Working Theory (English, LinkedIn) from August; Friends Intelligence (中文, 小红书) two weeks later.",
    now: true,
  },
  {
    year: "2026",
    text: "Friends Intelligence. Deposited under Australian legal deposit and held in the collections of the National Library of Australia and the State Library Victoria.",
  },
  {
    year: "2026",
    text: "The library opens. Friends Intelligence and Fish Fun published.",
  },
  {
    year: "2017",
    text: "Became a people manager — the start of a decade of engineering leadership.",
  },
];

export default function AboutPage() {
  return (
    <SiteShell current="/about">
      <Container>
        <section className="pt-8 min-[900px]:pt-12">
          <Kicker>
            <T en="About" zh="关于" />
          </Kicker>
          <PageTitle>
            <T en="Who I am, and why I build." zh="我是谁，为什么做这些。" />
          </PageTitle>
          {/* The rooms behind this door (2026-12-30): they left the top bar, not the site. */}
          <div className="mt-6 flex flex-wrap gap-2.5">
            {MORE_ROOMS.map((r) => (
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

        {/* The same three answers in Chinese, for readers who come from 小红书. */}
        <section className="prose-read mt-12 !font-sans" data-l="zh" lang="zh-Hans">
          <h2 className="display mb-4 text-[26px] leading-[1.3] min-[900px]:text-[28px]">
            我是谁？
          </h2>
          <p>
            我在中国长大，现在和家人住在澳大利亚墨尔本。平时的工作是带软件工程团队：2017
            年开始做管理，待过创业公司，也待过大企业，前后带过将近一百人。工作之外，我写书、写软件、弹钢琴、玩魔方，还扭气球，有时候就在街头和节庆上扭。
          </p>
          <h2 className="display mb-4 mt-12 text-[26px] leading-[1.3] min-[900px]:text-[28px]">
            为什么做这些？
          </h2>
          <p>
            因为生活、团队和软件，大部分都是靠“模式”在运转。模式可以被看见、被叫出名字、被重新设计。这里的每本书、每篇文章、每个项目，做的都是同一件事：把靠直觉能做成的事，变成别人也能用的方法。
          </p>
          <p>
            我给自己定了一条规矩：凡是我认真做出来的东西，最后都要在这里有一个长久的家。LinkedIn、小红书、GitHub、Amazon
            是作品去串门的地方，这里才是它们住的地方。
          </p>
          <h2 className="display mb-4 mt-12 text-[26px] leading-[1.3] min-[900px]:text-[28px]">
            我想做成什么？
          </h2>
          <p>
            十年后，这里应该有我完整的思考记录；二十年后，有我完整的作品；三十年后，我的孩子可以在这里逛一逛，看看他们的爸爸是怎么成长、怎么想事情、怎么把东西一样一样做出来的。
          </p>
        </section>

        <section className="prose-read mt-12" data-l="en">
          <h2 className="mb-4 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]">
            Who am I?
          </h2>
          <p>
            I grew up in China and live in Melbourne, Australia, with my family.
            By day I lead software engineering teams — I have been a people
            manager since 2017, across startups and large enterprises, with
            close to a hundred people managed along the way. Outside work I
            write books, build software, play the piano, solve Rubik&rsquo;s
            cubes, and twist balloon animals — sometimes on local streets and
            at festivals.
          </p>

          <h2 className="mb-4 mt-12 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]">
            Why do I build?
          </h2>
          <p>
            Because most of what runs our lives — and our teams, and our
            software — is patterns. Patterns can be seen, named, and
            redesigned. Every book, essay, project and idea here is the same
            move repeated: take something that works as instinct, and turn it
            into a system someone else can use.
          </p>
          <p>
            <em>{SITE.principle}</em> That is the rule this site exists to
            keep. LinkedIn, 小红书, GitHub, Amazon and YouTube are places my
            work visits; this library is where it lives.
          </p>

          <h2 className="mb-4 mt-12 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]">
            What am I trying to achieve?
          </h2>
          <p>
            In ten years, this site should hold a complete record of my
            thinking. In twenty, a complete collection of my work. In thirty,
            my children should be able to walk these shelves and see how their
            father grew, thought, and made things — one idea at a time.
          </p>
        </section>

        {/* Timeline — §05 */}
        <section className="mt-16 max-w-[640px]">
          <div className="meta mb-8"><T en="Milestones" zh="大事记（英文）" /></div>
          <div className="flex flex-col gap-7 border-l border-btnline pl-8">
            {TIMELINE.map((t) => (
              <div key={t.text} className="relative">
                <div
                  className={`absolute -left-[36.5px] top-1.5 h-2 w-2 rounded-full ${
                    t.now ? "bg-ink" : "border border-faint bg-paper"
                  }`}
                />
                <div className="font-mono text-[11.5px] text-faint">{t.year}</div>
                <div
                  className={`mt-1 font-serif text-[18px] ${
                    t.now ? "text-ink" : "text-ink-2"
                  }`}
                >
                  {t.text}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Elsewhere */}
        <section className="mt-16 max-w-[640px]">
          <div className="meta mb-5"><T en="Elsewhere" zh="别处的我" /></div>
          <ul className="flex flex-col gap-2 text-[14.5px] leading-[1.65] text-ink-2">
            <li>
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href={SITE.linkedin}>
                LinkedIn
              </a>{" "}
              — where Working Theory goes out: the essays, and now the
              English episodes.
            </li>
            <li>
              {SITE.xiaohongshu ? (
                <a
                  className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
                  href={SITE.xiaohongshu}
                  lang="zh-Hans"
                >
                  小红书
                </a>
              ) : (
                <span lang="zh-Hans">小红书</span>
              )}{" "}
              (Xiaohongshu) — where Friends Intelligence goes out: the
              Chinese episodes, one everyday practice at a time.
            </li>
            <li>
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href={SITE.github}>
                GitHub
              </a>{" "}
              — the public source: this site, the Friends Intelligence app,
              and a decade of learning in the open.
            </li>
            <li>
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href={SITE.amazonAuthor}>
                My Amazon author page
              </a>{" "}
              — the books, incl.{" "}
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href="https://www.amazon.com.au/dp/B0H5R5C8B6">
                Friends Intelligence
              </a>{" "}
              (companion app at{" "}
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href="https://friendsintelligence.net">
                friendsintelligence.net
              </a>
              ) and{" "}
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href="https://www.amazon.com/dp/B0HBVBBBBX">
                Fish Fun
              </a>
              , made with my daughter.
            </li>
            <li>
              <a className="text-accent transition-colors duration-[250ms] hover:text-accent-deep" href={SITE.goodreads}>
                Goodreads
              </a>{" "}
              — the author profile, and where reviews live.
            </li>
          </ul>
        </section>

        <p className="mt-20 font-serif text-[23px] italic leading-[1.5]">
          <T en="I’m building a body of work." zh="我在一件一件地攒作品。" />
        </p>

        <p className="mt-14 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          <T en="P.S. — this page is in tune. Try your home row." zh="附：这一页是调好音的。按按键盘中间那排字母试试。" />
        </p>
        <HiddenPiano />
      </Container>
    </SiteShell>
  );
}
