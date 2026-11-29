import {
  EPISODES,
  VIDEO_SERIES,
  VIDEO_SERIES_ORDER,
  type VideoEpisode,
  type VideoSeries,
  type VideoSeriesId,
} from "@/content/videos";

/*
 * Helpers over the video content model. Published episodes are the public
 * record; drafts build (for preview at their future URL) but stay out of
 * every listing, index and feed.
 */

export const SITE_URL = "https://haoqian.co";

/* Editions (another-language cuts of the same film, `editionOf`) are not
 * episodes of their own: every listing and count is built from this. */
export function getPublishedEpisodes(): VideoEpisode[] {
  return EPISODES.filter((e) => e.status === "published" && !e.editionOf).sort(
    (a, b) => b.sequence - a.sequence
  );
}

/** Published editions — they have pages (and sitemap entries) but sit in no listing. */
export function getPublishedEditions(): VideoEpisode[] {
  return EPISODES.filter((e) => e.status === "published" && !!e.editionOf);
}

/** The same film in its other languages: an edition's original, an original's editions. */
export function getEditions(episode: VideoEpisode): VideoEpisode[] {
  const root = episode.editionOf ?? episode.slug;
  return EPISODES.filter(
    (e) =>
      e.status === "published" &&
      e.slug !== episode.slug &&
      (e.slug === root || e.editionOf === root)
  );
}

/** How an episode's own language reads in the kicker — the series' label unless it is an edition. */
export function episodeLanguageLabel(episode: VideoEpisode): string {
  const series = VIDEO_SERIES[episode.series];
  if (episode.language === series.language) return series.languageLabel;
  return episode.language.startsWith("zh") ? "中文" : "English";
}

export function getAllEpisodes(): VideoEpisode[] {
  return EPISODES;
}

export function getEpisode(slug: string): VideoEpisode | undefined {
  return EPISODES.find((e) => e.slug === slug);
}

export function getSeries(episode: VideoEpisode): VideoSeries {
  return VIDEO_SERIES[episode.series];
}

/** Every series, in display order. */
export function getSeriesList(): VideoSeries[] {
  return VIDEO_SERIES_ORDER.map((id) => VIDEO_SERIES[id]);
}

/** Published episodes of one series, latest first. */
export function getPublishedEpisodesBySeries(id: VideoSeriesId): VideoEpisode[] {
  return getPublishedEpisodes().filter((e) => e.series === id);
}

/** Series that actually have published episodes — listings never show an empty shelf. */
export function getLiveSeries(): VideoSeries[] {
  return getSeriesList().filter(
    (s) => getPublishedEpisodesBySeries(s.id).length > 0
  );
}

/** The newest published episodes across every series — for the home page. */
export function getLatestEpisodes(n = 4): VideoEpisode[] {
  return [...getPublishedEpisodes()]
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, n);
}

/** Published episodes of one series grouped by topic (book pillar / essay series),
 * groups ordered by size, episodes latest first. Episodes without a topic fall
 * into one unlabelled group at the end. */
export function groupEpisodesByTopic(
  id: VideoSeriesId
): { topic: string | undefined; episodes: VideoEpisode[] }[] {
  const groups = new Map<string | undefined, VideoEpisode[]>();
  for (const e of getPublishedEpisodesBySeries(id)) {
    const list = groups.get(e.topic) ?? [];
    list.push(e);
    groups.set(e.topic, list);
  }
  return [...groups.entries()]
    .map(([topic, episodes]) => ({ topic, episodes }))
    .sort((a, b) => {
      if (a.topic === undefined) return 1;
      if (b.topic === undefined) return -1;
      return b.episodes.length - a.episodes.length;
    });
}

/** The home-index meta line — computed, so the count is always honest. */
export function videosIndexMeta(): string {
  const live = getLiveSeries();
  const n = getPublishedEpisodes().length;
  if (n === 0) return "in production";
  const series = live.length === 1 ? live[0].name : `${live.length} series`;
  return `${series} · ${n} episode${n === 1 ? "" : "s"}`;
}

/** Where the episode was distributed after publishing here — LinkedIn or 小红书. */
export function getDistributionUrl(episode: VideoEpisode): string | undefined {
  return episode.platformPublishedUrl ?? episode.linkedinPublishedUrl;
}

/** Previous/next within the same series, published episodes only. */
export function getNeighbours(episode: VideoEpisode): {
  earlier?: VideoEpisode;
  later?: VideoEpisode;
} {
  const inSeries = EPISODES.filter(
    (e) =>
      e.series === episode.series && e.status === "published" && !e.editionOf
  ).sort((a, b) => a.sequence - b.sequence);
  const i = inSeries.findIndex((e) => e.slug === episode.slug);
  if (i === -1) return {};
  return { earlier: inSeries[i - 1], later: inSeries[i + 1] };
}

export function episodeCanonicalUrl(episode: VideoEpisode): string {
  return `${SITE_URL}/videos/${episode.slug}`;
}

/** 372 → "6:12" */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** 372 → "PT6M12S" (schema.org duration) */
export function isoDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `PT${m}M${s}S`;
}

export function isFileVideo(url: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url) || url.startsWith("/");
}

export function isEmbedVideo(url: string): boolean {
  return /youtube\.com|youtu\.be|vimeo\.com/i.test(url);
}
