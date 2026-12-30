import type { Metadata } from "next";
import {
  SiteShell,
  Container,
  Kicker,
  PageTitle,
  Note,
} from "@/components/site/Chrome";
import { T } from "@/components/site/Lang";

export const metadata: Metadata = {
  title: "Talks",
  description:
    "Public thinking — talks, meetups, podcasts and recordings by Hao Qian.",
};

export default function TalksPage() {
  return (
    <SiteShell current="/talks">
      <Container>
        <section className="pt-8 min-[900px]:pt-12">
          <Kicker>
            <T en="Talks · none yet" zh="演讲 · 还没有" />
          </Kicker>
          <PageTitle>
            <T en="Talks." zh="演讲。" />
          </PageTitle>
        </section>

        <div className="mt-14 max-w-[720px]">
          <Note label={<T en="Empty" zh="空着" />}>
            <T
              en="Nothing here yet. Talks go up as they happen."
              zh="现在还没有。以后讲了，就放到这里。"
            />
          </Note>
        </div>
      </Container>
    </SiteShell>
  );
}
