import type { Metadata } from "next";
import {
  SiteShell,
  Container,
  Kicker,
  PageTitle,
  Lede,
} from "@/components/site/Chrome";
import { T } from "@/components/site/Lang";
import { getEssays, monthLabel } from "@/lib/essays";
import { WritingIndex, type EssayListItem } from "@/components/site/WritingIndex";
import { RandomTheory } from "@/components/site/RandomTheory";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Working Theory — Hao Qian's essay series on AI, engineering, systems and leadership. All 52 essays, readable here.",
};

export default function WritingPage() {
  const essays = getEssays();
  const items: EssayListItem[] = essays.map((e) => ({
    slug: e.slug,
    no: e.no,
    title: e.title,
    date: e.date,
    month: monthLabel(e.date),
    topics: e.topics,
    series: e.series,
    minutes: e.minutes,
  }));

  return (
    <SiteShell current="/writing">
      <Container>
        <section className="pt-8 min-[900px]:pt-12">
          <Kicker>
            <T
              en="Working Theory · № 1–52 · Jan–Jul 2026 · complete"
              zh="Working Theory · 第 1–52 篇 · 2026 年 1–7 月 · 已写完"
            />
          </Kicker>
          <PageTitle>
            <T en="One theory at a time." zh="一次讲一个道理。" />
          </PageTitle>
          <Lede>
            <T
              en="Fifty-two short essays on AI, engineering and leading teams. The series goes on in the Working Theory films."
              zh="52 篇短文，讲 AI、工程和带团队，原文是英文。这个系列现在接着拍成视频。"
            />
          </Lede>
          <div className="mt-7">
            <RandomTheory slugs={essays.map((e) => e.slug)} />
          </div>
        </section>

        <WritingIndex essays={items} />
      </Container>
    </SiteShell>
  );
}
