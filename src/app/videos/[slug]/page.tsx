import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SiteShell,
  Container,
  Kicker,
  Note,
} from "@/components/site/Chrome";
import { Connections } from "@/components/site/Connections";
import { TrackedVideo } from "@/components/site/TrackedVideo";
import type { VideoEpisode } from "@/content/videos";
import {
  getAllEpisodes,
  getEpisode,
  getSeries,
  getNeighbours,
  getEditions,
  episodeLanguageLabel,
  getDistributionUrl,
  episodeCanonicalUrl,
  formatDuration,
  isoDuration,
  isFileVideo,
  isEmbedVideo,
  SITE_URL,
} from "@/lib/videos";
import { formatDate } from "@/lib/essays";
import { getCardForEpisode } from "@/lib/today";
import { ActionCard } from "@/components/today/ActionCard";

/* Drafts build too, so an episode can be previewed at its future URL —
 * but they are noindex and appear in no listing. */
export function generateStaticParams() {
  return getAllEpisodes().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const episode = getEpisode(slug);
  if (!episode) return {};
  const series = getSeries(episode);
  const canonical = episodeCanonicalUrl(episode);
  const title = `${series.name} Ep. ${episode.sequence} — ${episode.title}${
    episode.titleEn ? ` (${episode.titleEn})` : ""
  }`;

  if (episode.status === "draft") {
    return { title, robots: { index: false, follow: false } };
  }

  return {
    title,
    description: episode.summary,
    alternates: { canonical },
    openGraph: {
      title,
      description: episode.summary,
      url: canonical,
      type: "video.other",
      images: [episode.poster ?? `/videos/${episode.slug}/opengraph-image`],
      ...(episode.publishedAt && {
        videos: episode.videoUrl
          ? [{ url: episode.videoUrl }]
          : undefined,
      }),
    },
  };
}

function VideoBlock({ episode }: { episode: VideoEpisode }) {
  const portrait = (episode.aspect ?? "9:16") === "9:16";
  const frame = portrait
    ? "mx-auto w-full max-w-[380px]"
    : "w-full";
  const ratio = portrait ? "aspect-[9/16]" : "aspect-video";

  if (!episode.videoUrl) {
    return (
      <div className={frame}>
        <div
          className={`${ratio} flex items-center justify-center rounded-[14px] border border-line bg-surface`}
        >
          <span className="meta">Video in production</span>
        </div>
      </div>
    );
  }

  if (isFileVideo(episode.videoUrl)) {
    return (
      <div className={frame}>
        <TrackedVideo
          ga={{ slug: episode.slug, series: episode.series, title: episode.title }}
          className={`${ratio} w-full rounded-[14px] border border-line bg-surface object-contain`}
          controls
          playsInline
          preload="metadata"
          poster={episode.poster}
        >
          {/* explicit type: the media shelf serves mp4s as octet-stream */}
          <source
            src={episode.videoUrl}
            type={/\.mp4(\?|#|$)/i.test(episode.videoUrl) ? "video/mp4" : undefined}
          />
          {episode.captions && (
            <track
              kind="captions"
              src={episode.captions}
              srcLang={episode.language}
              label="Captions"
              default
            />
          )}
        </TrackedVideo>
      </div>
    );
  }

  if (isEmbedVideo(episode.videoUrl)) {
    return (
      <div className={frame}>
        <iframe
          className={`${ratio} w-full rounded-[14px] border border-line bg-surface`}
          src={episode.videoUrl}
          title={episode.title}
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <a
      href={episode.videoUrl}
      className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
    >
      Watch the episode →
    </a>
  );
}

export default async function EpisodePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const episode = getEpisode(slug);
  if (!episode) notFound();
  const series = getSeries(episode);
  const { earlier, later } = getNeighbours(episode);
  const editions = getEditions(episode);
  const canonical = episodeCanonicalUrl(episode);
  /* the one action this episode leaves — its card in the /today deck */
  const card =
    episode.status === "published" ? getCardForEpisode(episode.slug) : undefined;

  /* VideoObject structured data — published episodes only, real fields only */
  const jsonLd =
    episode.status === "published" && episode.publishedAt
      ? {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: episode.title,
          description: episode.summary,
          uploadDate: episode.publishedAt,
          url: canonical,
          inLanguage: episode.language,
          ...(episode.poster && {
            thumbnailUrl: `${SITE_URL}${episode.poster.startsWith("/") ? "" : "/"}${episode.poster}`,
          }),
          ...(episode.durationSeconds && {
            duration: isoDuration(episode.durationSeconds),
          }),
          ...(episode.videoUrl &&
            (isEmbedVideo(episode.videoUrl)
              ? { embedUrl: episode.videoUrl }
              : {
                  contentUrl: episode.videoUrl.startsWith("/")
                    ? `${SITE_URL}${episode.videoUrl}`
                    : episode.videoUrl,
                })),
          author: { "@type": "Person", name: "Hao Qian", url: SITE_URL },
        }
      : null;

  return (
    <SiteShell current="/videos">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <Container>
        <article className="mx-auto max-w-[640px]" lang={episode.language}>
          <header className="pt-16 min-[900px]:pt-20">
            <Kicker>
              <span lang="en">
                <Link
                  href={`/videos#${series.id}`}
                  className="transition-colors duration-[250ms] hover:text-accent"
                >
                  {series.name}
                </Link>{" "}
                · {series.form} · {episodeLanguageLabel(episode)} · Ep.{" "}
                {episode.sequence}
              </span>
            </Kicker>
            <h1 className="mt-6 font-serif text-[32px] font-normal leading-[1.18] tracking-[-0.01em] min-[900px]:text-[44px] min-[900px]:leading-[1.15]">
              {episode.title}
            </h1>
            {episode.titleEn && (
              <p
                lang="en"
                className="mt-3 font-serif text-[17px] italic leading-[1.5] text-faint"
              >
                {episode.titleEn}
              </p>
            )}
            <p className="mt-5 max-w-[600px] font-serif text-[20px] italic leading-[1.5] text-ink-2 min-[900px]:text-[22px]">
              {episode.hook}
            </p>
            <div className="meta mt-6 !normal-case !tracking-[0.08em]" lang="en">
              {episode.publishedAt ? formatDate(episode.publishedAt) : "Draft"}
              {episode.durationSeconds
                ? ` · ${formatDuration(episode.durationSeconds)}`
                : ""}
              {episode.topic ? ` · ${episode.topic}` : ""}
            </div>
            {/* the same film in another language */}
            {editions.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                {editions.map((ed) => (
                  <Link
                    key={ed.slug}
                    href={`/videos/${ed.slug}`}
                    lang={ed.language}
                    className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
                  >
                    {ed.language.startsWith("zh")
                      ? `中文版 · ${ed.title} →`
                      : `Watch the English edition · ${ed.title} →`}
                  </Link>
                ))}
              </div>
            )}
          </header>

          {episode.status === "draft" && (
            <div className="mt-8">
              <Note label="Draft">
                This episode is not published yet. It is invisible everywhere
                except this direct URL.
              </Note>
            </div>
          )}

          <div className="mt-10">
            <VideoBlock episode={episode} />
          </div>

          <div className="prose-read mt-12">
            <p>{episode.summary}</p>
            {episode.summaryEn && <p lang="en">{episode.summaryEn}</p>}
          </div>

          {episode.keyPoints && episode.keyPoints.length > 0 && (
            <div className="mt-10 rounded-[14px] bg-surface px-6 py-5">
              <div className="meta !text-[11px]">The idea to keep</div>
              <ul className="mt-3 flex flex-col gap-2">
                {episode.keyPoints.map((point) => (
                  <li
                    key={point}
                    className="font-serif text-[18px] leading-[1.55] text-ink"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {card && (
            <Link
              href={`/today?card=${card.episode}`}
              className="group mt-10 grid grid-cols-[132px_1fr] items-center gap-x-6 rounded-[14px] border border-line p-5 transition-colors duration-[250ms] hover:border-faint min-[700px]:grid-cols-[168px_1fr] min-[700px]:gap-x-8"
            >
              <ActionCard card={card} variant="mini" />
              <div>
                <div className="meta !text-[11px]" lang="en">
                  One thing today
                </div>
                <div className="zh-display mt-2 text-[20px] leading-[1.3] min-[700px]:text-[23px]">
                  这一集留下的一件事
                </div>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-ink-2">
                  {card.why}
                </p>
                <div
                  className="mt-3 text-[13.5px] text-accent transition-colors duration-[250ms] group-hover:text-accent-deep"
                  lang="en"
                >
                  Open the card · 今天只做一件事 →
                </div>
              </div>
            </Link>
          )}

          {episode.supportingVisuals &&
            episode.supportingVisuals.length > 0 && (
              <div className="mt-12 flex flex-col gap-6">
                {episode.supportingVisuals.map((v) => (
                  <figure
                    key={v.src}
                    className="overflow-hidden rounded-[14px] border border-line"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.src}
                      alt={v.alt}
                      className="block w-full"
                      loading="lazy"
                    />
                    {v.caption && (
                      <figcaption className="border-t border-hairline px-5 py-3 text-[13px] leading-[1.6] text-ink-2">
                        {v.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}

          {episode.transcript && episode.transcript.length > 0 && (
            <section className="mt-14 border-t border-line pt-8">
              <h2 className="meta" lang="en">
                Transcript
                {episode.language.startsWith("zh") ? " · 文字稿" : ""}
              </h2>
              <div className="prose-read mt-6">
                {episode.transcript.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {episode.credits && episode.credits.length > 0 && (
            <div
              className="mt-12 flex flex-col gap-1 border-t border-line pt-6 text-[13px] leading-[1.6] text-ink-2"
              lang="en"
            >
              {episode.credits.map((c) => (
                <div key={`${c.label}-${c.text}`}>
                  <span className="meta mr-3 !text-[10.5px]">{c.label}</span>
                  {c.href ? (
                    <a
                      href={c.href}
                      className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
                    >
                      {c.text}
                    </a>
                  ) : (
                    c.text
                  )}
                </div>
              ))}
            </div>
          )}

          {episode.status === "published" &&
            (getDistributionUrl(episode) || series.platformUrl) && (
              <footer
                className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-[13.5px]"
                lang="en"
              >
                {getDistributionUrl(episode) ? (
                  <a
                    href={getDistributionUrl(episode)}
                    className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
                  >
                    Also published on {series.platform} →
                  </a>
                ) : (
                  <a
                    href={series.platformUrl}
                    className="text-accent transition-colors duration-[250ms] hover:text-accent-deep"
                  >
                    {series.name} on {series.platform}
                    {series.platformHandle ? ` · ${series.platformHandle}` : ""} →
                  </a>
                )}
              </footer>
            )}
        </article>

        <div className="mx-auto mt-10 max-w-[640px]">
          <Connections id={`video:${episode.slug}`} />
        </div>

        {/* neighbours */}
        {(earlier || later) && (
          <nav
            className="mx-auto mt-14 grid max-w-[640px] grid-cols-1 gap-4 min-[700px]:grid-cols-2"
            lang={episode.language}
          >
            {earlier ? (
              <Link
                href={`/videos/${earlier.slug}`}
                className="group rounded-[14px] border border-line p-5 transition-colors duration-[250ms] hover:border-faint"
              >
                <div className="meta !text-[11px]" lang="en">
                  ← Earlier · Ep. {earlier.sequence}
                </div>
                <div className="mt-2 font-serif text-[17px] leading-[1.4] group-hover:text-accent">
                  {earlier.title}
                </div>
              </Link>
            ) : (
              <div />
            )}
            {later ? (
              <Link
                href={`/videos/${later.slug}`}
                className="group rounded-[14px] border border-line p-5 text-right transition-colors duration-[250ms] hover:border-faint"
              >
                <div className="meta !text-[11px]" lang="en">
                  Later · Ep. {later.sequence} →
                </div>
                <div className="mt-2 font-serif text-[17px] leading-[1.4] group-hover:text-accent">
                  {later.title}
                </div>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        )}
      </Container>
    </SiteShell>
  );
}
