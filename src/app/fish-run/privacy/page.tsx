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

/** Every track in the game (from the game's repository: docs/release/app-store/music-credits.md). */
const MUSIC: { title: string; url: string; by: string; licence: string; terms: string }[] = [
  { title: "River of Io", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/River%20of%20Io.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Discovery Hit", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Discovery%20Hit.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Greta Sting", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Greta%20Sting.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Constance", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Constance.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Black Vortex", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Black%20Vortex.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Pixelland", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Pixelland.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Overworld", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Overworld.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Hyperfun", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Hyperfun.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Bit Quest", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Bit%20Quest.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Carefree", url: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3", by: "Kevin MacLeod", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Jumping Jamboree", url: "https://opengameart.org/content/jumping-jamboree", by: "tcarisland", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Melodic Mischief", url: "https://opengameart.org/content/melodic-mischief", by: "tcarisland", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Balagan", url: "https://opengameart.org/content/balagan", by: "Alexandr Zhelanov", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Oops", url: "https://opengameart.org/content/oops", by: "Alexandr Zhelanov", licence: "CC BY 4.0", terms: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Most Stereotypical Boss Theme Ever", url: "https://opengameart.org/content/most-stereotypical-boss-theme-ever", by: "Spring Spring", licence: "CC BY 3.0", terms: "https://creativecommons.org/licenses/by/3.0/" },
  { title: "Circus Dilemma", url: "https://opengameart.org/content/circus-dilemma", by: "Matthew Pablo", licence: "CC BY 3.0", terms: "https://creativecommons.org/licenses/by/3.0/" },
  { title: "Mr. Yamaguchi", url: "https://opengameart.org/content/mr-yamaguchi", by: "Kistol", licence: "CC BY 3.0", terms: "https://creativecommons.org/licenses/by/3.0/" },
  { title: "Determined Pursuit", url: "https://opengameart.org/content/determined-pursuit-epic-orchestra-loop", by: "Emma_MA", licence: "CC0", terms: "https://creativecommons.org/publicdomain/zero/1.0/" },
  { title: "choco bird's run", url: "https://opengameart.org/content/choco-birds-run", by: "Bobjt", licence: "CC0", terms: "https://creativecommons.org/publicdomain/zero/1.0/" },
  { title: "Children's March Theme", url: "https://opengameart.org/content/childrens-march-theme", by: "Cleyton Kauffman", licence: "CC0", terms: "https://creativecommons.org/publicdomain/zero/1.0/" },
];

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

          <h2
            id="credits"
            className="mb-4 mt-12 scroll-mt-24 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]"
          >
            Music credits
          </h2>
          <p>
            Each track was edited for the game: cut into a loop or a short
            sting, and its loudness levelled.
          </p>
          <ul>
            {MUSIC.map((m) => (
              <li key={m.title}>
                <a href={m.url}>{m.title}</a> by {m.by},{" "}
                <a href={m.terms}>{m.licence}</a>
              </li>
            ))}
          </ul>
          <p>
            Fish Run Theme: a melody written for the game with AI assistance,
            arranged with Suno.
          </p>
        </section>
      </Container>
    </SiteShell>
  );
}
