import type { Metadata } from "next";
import { SiteShell, Container, Kicker, PageTitle, Lede } from "@/components/site/Chrome";
import { Constellation } from "@/components/site/Constellation";
import { T } from "@/components/site/Lang";
import { getStarData } from "@/lib/constellation";

export const metadata: Metadata = {
  title: "Star map",
  description:
    "Every book, project, essay and idea on haoqian.co as one star chart — each line a real connection.",
};

/* The star chart had the home page's masthead until the 2026-12-30 redesign;
 * it keeps everything (hover, click, the poster button) in a room of its own. */
export default function MapPage() {
  return (
    <SiteShell current="/map">
      <Container>
        <section className="pt-8 min-[900px]:pt-12">
          <Kicker>
            <T en="Star map" zh="星图" />
          </Kicker>
          <PageTitle>
            <T en="Everything, as stars." zh="所有作品，连成星图。" />
          </PageTitle>
          <Lede>
            <T
              en="Each dot is a real work, each line a real connection. Click one to open it."
              zh="每个点是一件真的作品，每条线是一处真的关联。点一下就能打开。"
            />
          </Lede>
        </section>
        <section className="mt-8 max-w-[860px]">
          <Constellation data={getStarData()} />
        </section>
      </Container>
    </SiteShell>
  );
}
