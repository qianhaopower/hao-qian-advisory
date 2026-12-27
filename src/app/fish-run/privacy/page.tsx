import type { Metadata } from "next";
import { SiteShell, Container, Kicker, PageTitle } from "@/components/site/Chrome";

/**
 * /fish-run/privacy — the privacy policy and support contact of the game Fish Run
 * (2026-12-28; the App Store asks every app for both). Unlisted: no nav, home,
 * sitemap or search entry; the store page links here.
 */
export const metadata: Metadata = {
  title: "Fish Run: Privacy Policy",
  description: "Fish Run collects no personal information.",
  robots: { index: false, follow: false },
};

const CONTACT = "qianhaopower@gmail.com";

export default function FishRunPrivacyPage() {
  return (
    <SiteShell>
      <Container>
        <section className="pt-16 min-[900px]:pt-20">
          <Kicker>Fish Run</Kicker>
          <PageTitle>Privacy Policy</PageTitle>
        </section>

        <section className="prose-read mt-12 pb-24">
          <p className="meta">Last updated: 28 December 2026</p>

          <p>
            Fish Run does not collect, store or share any personal information.
          </p>

          <ul>
            <li>
              The game has no accounts and asks for no name, email or other
              details.
            </li>
            <li>
              The game does not connect to the internet. It has no advertising,
              no analytics and no third-party tracking.
            </li>
            <li>
              Your saved games and settings are kept only on your own device.
              Deleting the app deletes them.
            </li>
            <li>
              The game does not use the camera, the microphone, your location,
              your contacts or your photos.
            </li>
          </ul>

          <h2 className="mb-4 mt-12 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]">
            Children
          </h2>
          <p>
            Because the game collects nothing from anyone, it collects nothing
            from children.
          </p>

          <h2 className="mb-4 mt-12 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]">
            Changes
          </h2>
          <p>
            If this policy ever changes, the new version will be posted on this
            page.
          </p>

          <h2 className="mb-4 mt-12 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]">
            Support and contact
          </h2>
          <p>
            Questions about the game or this policy:{" "}
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </p>
        </section>
      </Container>
    </SiteShell>
  );
}
