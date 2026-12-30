import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/site/Lang";
import {
  SiteShell,
  Container,
  Kicker,
  PageTitle,
  Lede,
} from "@/components/site/Chrome";
import { BalloonDrift } from "@/components/site/BalloonDrift";
import { BalloonGallery } from "@/components/site/BalloonGallery";
import { Collection } from "@/components/balloons/Collection";
import { pieces } from "@/content/balloon-pieces";
import {
  BALLOON_ARCHIVE_ITEMS,
  BALLOON_ARCHIVE_PROFILE,
  BALLOON_STREET_ITEMS,
} from "@/content/balloon-archive";

export const metadata: Metadata = {
  title: "Balloons",
  description:
    "Balloon art by Hao Qian — Little Wow Balloons. Eighteen sculptures sorted by how hard they are to make, and the stand at markets, parties and festivals across Melbourne.",
};

export default function BalloonsPage() {
  const p = BALLOON_ARCHIVE_PROFILE;

  return (
    <SiteShell current="/balloons">
      <Container>
        <section className="pt-8 min-[900px]:pt-12">
          <Kicker>Little Wow Balloons</Kicker>
          <PageTitle>
            <T en="Turning air into WOW moments." zh="把空气变成一声“哇”。" />
          </PageTitle>
          <Lede>
            <T
              en="My balloon studio: twisting live at kids’ parties, markets and festivals across Melbourne."
              zh="我的气球小摊：在墨尔本的生日会、集市和节庆上现场扭气球。"
            />
          </Lede>
        </section>

        <section id="collection" className="mt-12 scroll-mt-6">
          <Kicker>
            <T en="The Little Wow Collection" zh="Little Wow 作品集" />
          </Kicker>
          <h2 className="display mt-3 text-[30px] leading-[1.05] text-ink min-[900px]:text-[44px]">
            <T en="Air, held in shape." zh="把空气扭成形状。" />
          </h2>
          <p className="mt-3 max-w-[640px] text-[17px] leading-[1.5] text-ink-2">
            <T
              en={`${pieces.length} balloon sculptures, twisted by hand in Melbourne. Pick one to see it up close.`}
              zh={`${pieces.length} 件气球作品，都是在墨尔本一个个手扭出来的。点一个看大图。`}
            />
          </p>
          <Collection />
          <p className="mt-8 max-w-[640px] text-[15px] leading-[1.6] text-ink-2">
            <T
              en="It starts with a straight line of latex and a breath of air. Each piece is photographed on its own, so the colour and the twist are all there is to look at. Films of the making are on their way, one piece at a time."
              zh="一切从一根直直的乳胶气球和一口气开始。每件作品都单独拍，只看颜色和扭法。制作过程的视频会一件一件补上。"
            />
          </p>
        </section>

        {BALLOON_STREET_ITEMS.length > 0 && (
          <section className="mt-12">
            <h2 className="meta !text-[11px]">
              On the street · markets, festivals, commissions
            </h2>
            <BalloonGallery items={BALLOON_STREET_ITEMS} crop={false} />
          </section>
        )}

        <div className="mt-14 flex max-w-[640px] items-start gap-4 border-t border-line pt-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.logo}
            alt="Little Wow Balloons logo"
            className="h-12 w-12 shrink-0 rounded-full border border-line"
          />
          <p className="text-[14.5px] leading-[1.6] text-ink-2">
            <a
              href={p.url}
              className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
            >
              @{p.handle} ↗
            </a>{" "}
            on Instagram was the studio&apos;s shopfront. As that account turns
            toward books and leadership, the balloon work moves here — where
            nothing expires.
          </p>
        </div>

        {BALLOON_ARCHIVE_ITEMS.length > 0 && (
          <section className="mt-12">
            <h2 className="meta !text-[11px]">
              From Instagram · {BALLOON_ARCHIVE_ITEMS.length} photos
            </h2>
            <BalloonGallery items={BALLOON_ARCHIVE_ITEMS} />
          </section>
        )}

        <div className="mt-14 flex max-w-[640px] flex-wrap items-baseline gap-x-8 gap-y-3 rounded-[14px] bg-surface px-6 py-4">
          <span className="meta !text-[11px] text-connect">The studio</span>
          <Link
            href="/projects/little-wow-balloons"
            className="text-[13.5px] text-accent transition-colors duration-[250ms] hover:text-accent-deep"
          >
            How the booking site was built →
          </Link>
        </div>

        <BalloonDrift />
      </Container>
    </SiteShell>
  );
}
