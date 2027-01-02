/*
 * Video episodes — the library's on-camera work.
 *
 * Same philosophy as the rest of the library: the website is the canonical
 * home; platforms are distribution. Adding an episode = adding one entry to
 * EPISODES below. No CMS, ever.
 *
 * Four series live here, each with its own language and its own channel:
 *   working-theory        English · distributed on LinkedIn
 *   friends-intelligence  中文     · distributed on 小红书 (Xiaohongshu)
 *   piano                 no words · LinkedIn + WeChat Moments
 *                         (production: scripts/piano-pipeline, docs/PIANO_FORMAT_REFERENCE.md)
 *   fun                   中文     · one-off gag films, WeChat Moments
 *                         (production: scripts/fun-pipeline; no schedule, no format bible)
 * Page code reads VIDEO_SERIES; adding a line = one more entry here.
 *
 * Draft episodes: status "draft" keeps an episode OUT of the index page,
 * home, search, sitemap and structured data, and its page is noindex —
 * but the page still builds, so Hao can preview it at its future URL
 * before flipping status to "published".
 */
import { SITE } from "@/content/site";

export type VideoSeriesId =
  | "working-theory"
  | "friends-intelligence"
  | "piano"
  | "fun";

export type VideoSeries = {
  id: VideoSeriesId;
  /** Display name — matches the naming used across the library. */
  name: string;
  /** Short qualifier distinguishing the video line from the essay/book line. */
  form: string;
  /** BCP 47 language of the episodes, e.g. "en", "zh-Hans". */
  language: string;
  /** How the language reads on the page, e.g. "English", "中文". */
  languageLabel: string;
  /** English description — used in metadata and the library chrome. */
  description: string;
  /** Description in the series' own language, shown beside the English one. */
  nativeDescription?: string;
  /** Where episodes are distributed after publishing here first. */
  platform: string;
  /** The channel itself — omitted until the URL is known; never a guess. */
  platformUrl?: string;
  /** The account name on that channel, when it differs from Hao's own. */
  platformHandle?: string;
  /** Where the ideas come from — the essays, the book. */
  origin?: { label: string; href: string };
};

export const VIDEO_SERIES: Record<VideoSeriesId, VideoSeries> = {
  "working-theory": {
    id: "working-theory",
    name: "Working Theory",
    form: "On camera",
    language: "en",
    languageLabel: "English",
    description:
      "The theory series, spoken — one idea per episode, face to camera, published here first and distributed on LinkedIn.",
    platform: "LinkedIn",
    platformUrl: SITE.linkedin,
    origin: { label: "From the essays", href: "/writing" },
  },
  "friends-intelligence": {
    id: "friends-intelligence",
    name: "Friends Intelligence",
    form: "On camera",
    language: "zh-Hans",
    languageLabel: "中文",
    description:
      "The book's seven intelligences, spoken in Chinese — one everyday practice per episode, face to camera, published here first and distributed on 小红书 (Xiaohongshu).",
    nativeDescription:
      "用七种智慧拆解生活：财富 · 关系 · 学习 · 情绪 · 营养 · 运动 · 睡眠。每集一个小窍门，先在这里发表，再发到小红书。",
    platform: "小红书",
    platformUrl: SITE.xiaohongshu || undefined,
    platformHandle: SITE.xiaohongshuHandle,
    origin: { label: "From the book", href: "/books/friends-intelligence" },
  },
  piano: {
    id: "piano",
    name: "At the Piano",
    form: "Performance",
    language: "en",
    languageLabel: "Instrumental",
    description:
      "Hao at the upright piano at home — one unbroken take per film, every angle cut from a single camera, and the performance as the only soundtrack. Published here first, then shared on LinkedIn and WeChat Moments.",
    platform: "LinkedIn",
    platformUrl: SITE.linkedin,
  },
  fun: {
    id: "fun",
    name: "Just for Fun",
    form: "Short film",
    language: "zh-Hans",
    languageLabel: "中文",
    description:
      "Films made for no reason except that they were fun — usually an ordinary phone clip, taken far more seriously than it deserves. No schedule: one appears when something happens.",
    nativeDescription:
      "没什么道理，就是好玩儿：多半是随手拍的一段手机视频，用远超必要的严肃来对待。",
    platform: "WeChat Moments",
  },
};

/** Display order on /videos and the home index. */
export const VIDEO_SERIES_ORDER: VideoSeriesId[] = [
  "friends-intelligence",
  "working-theory",
  "piano",
  "fun",
];

export type SupportingVisual = {
  /** public path, e.g. /videos/wtv-1/figure-1.jpg */
  src: string;
  alt: string;
  caption?: string;
};

export type SevenDaySignals = {
  /** date the snapshot was taken, ISO yyyy-mm-dd */
  recordedAt: string;
  /** reach: views or impressions on the distribution platform */
  reach?: number;
  /** meaningful response: comments + saves + shares */
  responses?: number;
  /** identity/conversion signal: relevant follows, useful DMs, invitations */
  inbound?: string;
  note?: string;
};

export type VideoEpisode = {
  slug: string;
  series: VideoSeriesId;
  /** Episode number within the series (video numbering, not essay №). */
  sequence: number;
  /**
   * This entry is another-language EDITION of the film whose slug is given here
   * (same cut, the words in another language). An edition has its own page,
   * linked from the original and back, but it is not a second episode: it stays
   * out of every listing, count and search result, and carries the original's
   * sequence number.
   */
  editionOf?: string;
  title: string;
  /** English gloss of a non-English title — for readers of the library, and share cards. */
  titleEn?: string;
  status: "draft" | "published";
  /** ISO yyyy-mm-dd. Required once published. */
  publishedAt?: string;
  /** BCP 47, e.g. "en" */
  language: string;
  /** Whole seconds. Omit until the final cut exists. */
  durationSeconds?: number;
  /** The opening claim — one sentence the viewer can repeat. */
  hook: string;
  /** 2–3 sentence summary for listings and metadata. */
  summary: string;
  /** The same in English, shown under the summary — for a non-English film
   * that readers of English are being sent to. */
  summaryEn?: string;
  /**
   * Final video. Either a file URL (.mp4/.webm) rendered as a native player,
   * or a YouTube/Vimeo embed URL rendered as an iframe. Video files live on
   * the media shelf (GitHub release "media" — scripts/publish-video.sh),
   * never in the repo. Omit while the episode is in production.
   */
  videoUrl?: string;
  /** "9:16" (default for this series) or "16:9" */
  aspect?: "9:16" | "16:9";
  /** Poster/thumbnail, public path or URL. */
  poster?: string;
  /** WebVTT captions file (public path). Used only with file URLs. */
  captions?: string;
  /** The full script/transcript, one string per paragraph. Part of the permanent record. */
  transcript?: string[];
  /** The idea to keep — short list the viewer should remember. */
  keyPoints?: string[];
  /** Diagrams, charts, evidence shown in the episode. */
  supportingVisuals?: SupportingVisual[];
  /** Where the episode sits in its source — a book pillar, an essay series. */
  topic?: string;
  /** LinkedIn publishing package (manual publishing, Phase 1). */
  linkedinCaption?: string;
  linkedinTags?: string[];
  /** Filled in AFTER publishing natively on LinkedIn. */
  linkedinPublishedUrl?: string;
  /** Publishing package for a non-LinkedIn channel (小红书 note text + tags). */
  platformCaption?: string;
  platformTags?: string[];
  /** Filled in AFTER the note goes live on that channel. */
  platformPublishedUrl?: string;
  /** Seven-day snapshot, recorded manually. */
  signals?: SevenDaySignals;
  /** Credits the page must carry — e.g. CC BY music (title, author, source, licence). */
  credits?: { label: string; text: string; href?: string }[];
};

export const EPISODES: VideoEpisode[] = [
  {
    slug: "speaker-theory",
    series: "working-theory",
    sequence: 1,
    title: "Speaker Theory",
    status: "published",
    publishedAt: "2026-08-16",
    language: "en",
    durationSeconds: 108,
    hook: "The same sentence, said by a different person — or heard on a different day — is a different sentence.",
    summary:
      "Why leadership communication is like adjusting a speaker's volume: the same words land as a whisper from a peer and a siren from a manager, your title moves your default volume, and the listener's moment moves their sensitivity. Told through one real story — a single curious question at a project review, asked during performance season.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/speaker-theory.mp4",
    aspect: "9:16",
    poster: "/videos/speaker-theory/poster.jpg",
    captions: "/videos/speaker-theory/captions.vtt",
    transcript: [
      "The same sentence, said by a different person — or heard on a different day — is a different sentence.",
      "What lands as a whisper from a peer can land as a siren from a manager.",
      "We are taught that communication is about choosing the right words. I spent years polishing the words. Turns out, the words are only half of it.",
      "I once told the team: “We need to tighten our project timeline.” One engineer heard: small adjustments. Another heard: we're in trouble — drop everything. Same words. Same meeting.",
      "And here's the part I learned the hard way. At a final perf review — with genuinely good results — I asked one question, out of pure curiosity: “Why is this number different from what we expected?”",
      "Over the next few days, team members found me, one by one, quietly asking what my real concern was. Whether I thought the project had failed. I didn't. I was just curious.",
      "But it was the performance review season. Everyone's sensitivity was turned all the way up. And my title meant my question left my mouth at volume 3 — and arrived at volume 10.",
      "That's the thing about titles: when your title changes, your default volume changes with it. A comment that used to be one opinion becomes the direction. You don't get to opt out of this.",
      "So here is my working theory: leadership communication is like adjusting a speaker's volume. The message isn't just the words — it's the words, times who you are, times where they are.",
    ],
    keyPoints: [
      "The message isn't just the words — it's the words, times who you are, times where they are.",
      "Most word problems are volume problems.",
    ],
    linkedinCaption:
      "Most word problems are volume problems.\n\nEp. 1 of Working Theory, on camera: why the same sentence lands as a whisper from a peer and a siren from a manager — and what changed when my title did.\n\nFull episode, transcript included, lives here first: https://haoqian.co/videos/speaker-theory",
    linkedinTags: ["WorkingTheory", "Leadership"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7494997549993431040/",
  },
  {
    slug: "ai-throughput-shift",
    series: "working-theory",
    sequence: 2,
    title: "AI Throughput Shift",
    status: "published",
    publishedAt: "2026-08-18",
    language: "en",
    durationSeconds: 87,
    hook: "AI didn't make engineers faster. It changed the job.",
    summary:
      "The same size project: four engineers and four months in 2021, two engineers and one month last year — call it 8 to 16 times faster, with nobody working longer hours. What changed is what engineers actually do all day: less writing code, more reviewing, aligning and setting guardrails — the judgment work. Which leaves one management question: team structure, planning and growth paths were all designed for the old job — do they still match the job engineers are actually doing now?",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/ai-throughput-shift.mp4",
    aspect: "9:16",
    poster: "/videos/ai-throughput-shift/poster.jpg",
    captions: "/videos/ai-throughput-shift/captions.vtt",
    transcript: [
      "Four engineers. Four months. That's what a project took us in 2021. Last year, my team shipped a project about the same size: two engineers, one month. Call it 8 to 16 times faster.",
      "Nobody worked longer hours. Nobody typed faster. What changed is what engineers actually do all day.",
      "In my team, engineers spend less of their day writing code, and more of it reviewing code, aligning requirements, and setting guardrails — the judgment work.",
      "One more thing changed. In 2021, if we needed a new framework, delivery slowed down while people went off and learned it. Nobody does that anymore. You learn it while you build. Same week. Same task.",
      "So here is my working theory: AI didn't make engineers faster. It changed the job.",
      "That's what I keep coming back to as a manager: my team's structure, my planning, the way engineers grow here — all of it was designed for the old job.",
      "So the question isn't “how much faster can we go.” It is: does the way I run this team still match the job my engineers are actually doing now?",
    ],
    keyPoints: [
      "AI didn't make engineers faster — it changed what engineers do all day: the judgment work of reviewing, aligning and setting guardrails.",
      "Team structure, planning and growth paths were designed for the old job — check they still match the job engineers are actually doing.",
    ],
    linkedinCaption:
      "Four engineers, four months — that was 2021. Two engineers, one month — last year. Same size project.\n\nEp. 2 of Working Theory, on camera: AI changed what engineers actually do all day — and most teams are still structured for the old job.\n\nFull episode + transcript: https://haoqian.co/videos/ai-throughput-shift\n\n#WorkingTheory #EngineeringLeadership",
    linkedinTags: ["WorkingTheory", "EngineeringLeadership"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7495452142133080066/",
  },
  {
    slug: "retrain-the-model",
    series: "working-theory",
    sequence: 3,
    title: "Retrain the Model",
    status: "published",
    publishedAt: "2026-08-20",
    language: "en",
    durationSeconds: 106,
    hook: "You don't argue with a stale model. You retrain it.",
    summary:
      "LinkedIn locked Hao out for posting three times in ten minutes — its spam filter is a model trained on the old world's data, where no human writes that fast. But that morning the three posts were real: ideas argued out loud with AI as a sparring partner, work that used to take hours done in minutes. Orgs run on models like that filter too — approval chains, review cycles, meeting cadence, planning timelines, all trained on how fast a human used to work. You don't argue with a stale model; you retrain it.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/retrain-the-model.mp4",
    aspect: "9:16",
    poster: "/videos/retrain-the-model/poster.jpg",
    captions: "/videos/retrain-the-model/captions.vtt",
    transcript: [
      "LinkedIn locked me out for a bit a few months ago. My crime: posting three times in about ten minutes. The system looked at that and decided: “No human writes that fast. Must be a bot.”",
      "Here is what actually happened that morning. I had three ideas in my head. I talked them through with AI, by voice — thinking out loud, arguing back, rewriting as I went. The ideas were mine. The writing was mine. AI was a sparring partner.",
      "By the time I sat down, all three were ready to post. Work that used to take hours took minutes.",
      "The way I see it, LinkedIn's spam filter is a model — and every model is trained on the old world's data. In the old world, three real posts — three real posts in ten minutes — means a bot. So the model looked at me and said: “Broken.” But the model is what's broken down.",
      "And the models like this are everywhere. Your org runs on them, too. Approval chains, review cycles, meeting cadence, planning timelines — all trained on how fast a human used to work.",
      "So here is my working theory: the rules were trained on old data. AI just changed the data. You don't argue with a stale model — you retrain it.",
      "So which of your models is still running on old data?",
    ],
    keyPoints: [
      "Every rule in your org is a model trained on the old world's data — approval chains, review cycles, planning timelines all encode how fast a human used to work.",
      "AI changed the data. You don't argue with a stale model — you retrain it.",
    ],
    linkedinCaption:
      "LinkedIn locked me out for a bit a few months ago. My crime: posting three times in ten minutes.\n\nIts spam filter is a model trained on the old world's data. Your org runs on models like it too — approval chains, review cycles, planning timelines.\n\nEp. 3 of Working Theory, on camera: you don't argue with a stale model. You retrain it.\n\nFull episode + transcript: https://haoqian.co/videos/retrain-the-model\n\n#WorkingTheory #AI",
    linkedinTags: ["WorkingTheory", "AI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7496085419265142784/",
  },
  {
    slug: "iq-to-eq",
    series: "working-theory",
    sequence: 4,
    title: "IQ-to-EQ Career Weighting",
    status: "published",
    publishedAt: "2026-08-21",
    language: "en",
    durationSeconds: 87,
    hook: "Your career runs on two lines — IQ and EQ. Both rise. One rises faster.",
    summary:
      "Early on, IQ does the heavy lifting: problems land well-defined and the job is to solve them well. Then scope grows, problems arrive fuzzy, and the day fills with hard conflicts, trade-offs and conversations — EQ becomes proportionally more important, and keeps going. One hard meeting where everyone walks out aligned can save a team weeks; a few sentences in the room can turn it. The bigger your scope, the more the EQ line carries your career — which line have you been training?",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/iq-to-eq.mp4",
    aspect: "9:16",
    poster: "/videos/iq-to-eq/poster.jpg",
    captions: "/videos/iq-to-eq/captions.vtt",
    transcript: [
      "Your career runs on two lines. The IQ line. And the EQ line. Both keep rising. But one rises faster.",
      "At the very start, IQ does the heavy lifting. As a junior, you get a lot of care from the seniors around you. Problems land on your desk well-defined. The job is to solve them well.",
      "Then the job changes. Scope gets bigger. Problems arrive fuzzy. You're working with people from very different backgrounds. Hard conflicts. Hard trade-offs. Hard conversations — daily.",
      "So IQ still matters. EQ just becomes, proportionally, more important. And it keeps going.",
      "The moment I realised this: one hard meeting, where everyone walks out actually aligned, can save my team weeks of work. Because alignment moves multiple teams in one direction. And inside that room, a few sentences can turn the whole meeting. That's all EQ playing.",
      "So here is my working theory: the weight keeps shifting. The bigger your scope, the more the EQ line carries your career.",
      "Worth checking your own two lines — which one have you been training?",
    ],
    keyPoints: [
      "Both lines keep rising; the EQ line rises faster as scope grows.",
      "One hard meeting that ends aligned can save a team weeks — that's EQ at work.",
    ],
    linkedinCaption:
      "One hard meeting, done well, can save a team weeks of work.\n\nEp. 4 of Working Theory, on camera: your career runs on two lines — IQ and EQ. Both rise. One rises faster.\n\nFull episode + transcript: https://haoqian.co/videos/iq-to-eq\n\n#WorkingTheory #CareerGrowth",
    linkedinTags: ["WorkingTheory", "CareerGrowth"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7496420869465079808/",
  },
  {
    slug: "goldilocks-load",
    series: "working-theory",
    sequence: 5,
    title: "The Goldilocks Load",
    status: "published",
    publishedAt: "2026-08-22",
    language: "en",
    durationSeconds: 110,
    hook: "People grow at the Goldilocks load — a little more than they can carry today, light enough to recover from.",
    summary:
      "A good trainer adds five kilos to the bar — maybe ten, never twenty. Careers work the same way: the job is to keep finding the extra weight that's just right, whether that's a harder problem, a riskier deployment, one more team to align, or a project that runs months instead of weeks. One real example from Hao's team: an engineer who could coordinate inside the team and next door, given exactly one extra team beyond the org — on purpose, as a stretch — aligned them beautifully, and his range and Hao's trust grew together. Finding that weight, one person at a time, is most of the manager's job.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/goldilocks-load.mp4",
    aspect: "9:16",
    poster: "/videos/goldilocks-load/poster.jpg",
    captions: "/videos/goldilocks-load/captions.vtt",
    transcript: [
      "How do you grow a person on your team? Same way a good trainer grows you. They add five kilos to the bar. Maybe ten. Never twenty. Enough that you feel it. Light enough that you recover.",
      "Careers work the same way. The job is to keep finding the Goldilocks load — the extra weight that's just right. In a career, the extra weight comes in a few shapes: a harder technical problem, a riskier deployment, one more team to align, or a project that runs months instead of weeks.",
      "Get the load right, and the person steps out of their comfort zone, learns something new — and still feels neither stressed nor defeated.",
      "Here's one from my team. One engineer could already coordinate inside our team, and with the team next door. The next level: aligning teams beyond our org. So I set it up on purpose, as a stretch. One extra team beyond our org. Just one. He aligned them beautifully. And from that point on, his range grew — and so did my trust. Next time something like this comes up, it's his.",
      "So here is my working theory: people grow at the Goldilocks load. A little more than what they can carry today. Light enough to recover from. And finding that weight — again and again, one person at a time — that's most of the manager's job.",
    ],
    keyPoints: [
      "Add five kilos, never twenty: the extra weight that's just right.",
      "Finding that weight for each person, again and again, is most of the manager's job.",
    ],
    linkedinCaption:
      "A good trainer adds five kilos, never twenty. Growing people works the same way.\n\nEp. 5 of Working Theory, on camera: the Goldilocks load — a little more than someone can carry today, light enough to recover from. One real example from my team.\n\nFull episode + transcript: https://haoqian.co/videos/goldilocks-load\n\n#WorkingTheory #EngineeringManagement",
    linkedinTags: ["WorkingTheory", "EngineeringManagement"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/posts/hao-qian-9ab0b04b_workingtheory-engineeringmanagement-ugcPost-7496899874139832323-bBRf/",
  },
  {
    slug: "attention-is-not-cheap",
    series: "working-theory",
    sequence: 6,
    title: "Attention Is Not Cheap",
    status: "published",
    publishedAt: "2026-08-22",
    language: "en",
    durationSeconds: 95,
    hook: "Information is cheap. Attention is not.",
    summary:
      "Text, video, documents — the carriers of information cost almost nothing to make now, and work is drowning in them. But the passage from seeing something to understanding it is as narrow as it has always been. Hao wrote a ten-page proposal with every edge case and every risk; his manager's feedback was “you lost me” — she cared, she just physically couldn't. The hard skill in the AI era runs both ways: presenting information at the right level of attention, and spending your own attention on the right information.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/attention-is-not-cheap.mp4",
    aspect: "9:16",
    poster: "/videos/attention-is-not-cheap/poster.jpg",
    captions: "/videos/attention-is-not-cheap/captions.vtt",
    transcript: [
      "Information is cheap. Attention is not.",
      "Text, video, documents — the carriers of information cost almost nothing to make now. We live in a world drowning in information. Certainly at work. But the passage from seeing something to understanding it — that passage is still narrow. As narrow as it's always been.",
      "Here is how I learned that. I recently wrote a proposal. Ten pages. Every edge case. Every risk — with a mitigation plan for each. I didn't write a proposal. I wrote a mini book.",
      "My manager's feedback: “Too much detail. It is diluting your point. You lost me.” And she was right. She cared. She just physically couldn't. I drowned her in detail. I asked for attention that nobody can afford. The proposal didn't pass.",
      "So here is my working theory: the hard skill in the AI era runs both ways — presenting information at the right level of attention, and spending our own attention on the right information. Information will keep getting cheaper. Attention stays scarce.",
      "So, honest question: what's the longest document you ever sent that nobody actually read?",
    ],
    keyPoints: [
      "The passage from seeing to understanding is as narrow as it has always been.",
      "The hard skill runs both ways: present at the right level of attention, and spend your own attention on the right information.",
    ],
    linkedinCaption:
      "Information is cheap. Attention is not.\n\nEp. 6 of Working Theory, on camera: I wrote a ten-page proposal with every edge case and every risk. My manager's feedback: \"You lost me.\" She was right.\n\nFull episode + transcript: https://haoqian.co/videos/attention-is-not-cheap\n\n#WorkingTheory #Leadership",
    linkedinTags: ["WorkingTheory", "Leadership"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7497600638604750848/",
  },
  {
    slug: "html-is-the-new-english",
    series: "working-theory",
    sequence: 7,
    title: "HTML Is The New English",
    status: "published",
    publishedAt: "2026-08-22",
    language: "en",
    durationSeconds: 86,
    hook: "HTML is the new English.",
    summary:
      "A few years ago even a simple web page took real skill; that barrier is gone. Anyone can describe what they want to an agent and get back an animated page with diagrams, formatting, video and sound. At work, people are building pages instead of sending long docs — pulling the data together, connecting the dots in diagrams, animating it. The downside is real (version control, commenting on a sentence); the upside is that you see it in a way a static page never showed you. Present your information in ways you couldn't imagine before — expand your vocabulary to code.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/html-is-the-new-english.mp4",
    aspect: "9:16",
    poster: "/videos/html-is-the-new-english/poster.jpg",
    captions: "/videos/html-is-the-new-english/captions.vtt",
    transcript: [
      "HTML is the new English.",
      "A few years ago, producing code — even a simple web page — took real skill. That barrier is gone. Today anyone can open a laptop, describe to an agent what they want, and get a page with diagrams, rich formatting, colour, video, sound — a beautiful animated page they can present.",
      "English is still better at some things. But the ways we can communicate asynchronously just expanded — exponentially. Because now, anyone can make HTML.",
      "Here is what I see at work. We write a lot of internal doc pages. Long ones. Now, more and more, instead of sending a doc, people build a page. They pull data all together. They connect the dots in diagrams. They animate it. And they send you that.",
      "The downside is real. You lose version control. You lose commenting on sentences. The upside: you see it. In a way a static page could never show you.",
      "So here is my working theory: present your information in ways you could not imagine before. Expand your vocabulary to code.",
    ],
    keyPoints: [
      "The barrier to making code is gone — anyone can make HTML now.",
      "Expand your vocabulary to code: present information in ways a static page never could.",
    ],
    linkedinCaption:
      "HTML is the new English.\n\nEp. 7 of Working Theory, on camera: the barrier to making code is gone — so people are sending animated pages instead of long documents, and communication just got a new vocabulary.\n\nFull episode + transcript: https://haoqian.co/videos/html-is-the-new-english\n\n#WorkingTheory #AI",
    linkedinTags: ["WorkingTheory", "AI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7498694264994820096/",
  },
  {
    slug: "good-work-doesnt-speak",
    series: "working-theory",
    sequence: 8,
    title: "Good Work Doesn't Speak",
    status: "published",
    publishedAt: "2026-08-29",
    language: "en",
    durationSeconds: 97,
    hook: "Many new managers believe good work speaks for itself. It doesn't.",
    summary:
      "You solved a serious cross-department problem — and everyone else saw one small task. In a large company people see only a compressed version of reality: each leader holds one fragment, nobody sees the whole system. So fixing the problem is only step one; the real job is converting the value you created into organizational memory — in the right forum, explain what broke, why it mattered, what changed, and why it won't happen again. That's not exaggerating the impact; it's making the full picture visible. The trust it earns becomes the capital for the next, bigger problem.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/good-work-doesnt-speak.mp4",
    aspect: "9:16",
    poster: "/videos/good-work-doesnt-speak/poster.jpg",
    captions: "/videos/good-work-doesnt-speak/captions.vtt",
    transcript: [
      "Have you ever done something that is really difficult — and watched everyone treat it like it was easy? You solved a serious cross-department problem. But everyone else saw one small task.",
      "Many new managers believe good work speaks for itself. It doesn't. And this isn't about bragging.",
      "In large companies, people see only a compressed version of reality from a few sources. You understand the dependencies, the escalations, and the root causes. But each leader sees only one fragment. Nobody sees the whole system.",
      "Fixing the problem is only the first step. You also need to convert the value you created into organizational memory. In the right forum, explain what broke, why it mattered, what changed, and why it won't happen again.",
      "You are not exaggerating the impact. You are making the full picture visible.",
      "When the organization understands and remembers your impact, you earn trust. The trust becomes the capital to solve the next, bigger problem. You grow. And your team grows with you.",
    ],
    keyPoints: [
      "Each leader sees one fragment of what you did; nobody sees the whole system — good work cannot speak for itself.",
      "Convert the value into organizational memory: what broke, why it mattered, what changed, why it won't happen again.",
    ],
    linkedinCaption:
      "Many new managers believe good work speaks for itself. It doesn't.\n\nEp. 8 of Working Theory, on camera: in a large company every leader sees one fragment of what you did. Fixing the problem is step one — converting it into organizational memory is the real job.\n\nFull episode + transcript: https://haoqian.co/videos/good-work-doesnt-speak\n\n#WorkingTheory #EngineeringLeadership",
    linkedinTags: ["WorkingTheory", "EngineeringLeadership"],
  },
  {
    slug: "self-assessment",
    series: "working-theory",
    sequence: 11,
    title: "Self-Assessment",
    status: "published",
    publishedAt: "2026-08-31",
    language: "en",
    durationSeconds: 135,
    hook: "By the time you write your self-assessment, it's too late to tell a new story.",
    summary:
      "The first unscripted episode — spoken freely, no teleprompter. The common self-assessment mistake is telling a new story and hoping your manager digs in; but a manager recalls a whole cycle of perceived reality before your document ever lands. Anything completely new is a risk: unseen work, invisible impact, or worse. The fix runs through the whole cycle — use every one-on-one to present your impact, the data you changed, the needle you moved, so the self-assessment becomes a summary of a reality you already share.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/self-assessment.mp4",
    aspect: "9:16",
    poster: "/videos/self-assessment/poster.jpg",
    captions: "/videos/self-assessment/captions.vtt",
    transcript: [
      "Today, I'm going to talk about self-assessments. Everybody knows self-assessments is really important in terms of performance management. Basically, it's a piece of document that you officially present to your manager: what you have done in this performance cycle.",
      "However, a common mistake a lot of people make is: create a new story in their self-assessment, in the hope of your manager is going to actually dig into the new story during the performance management cycle. It's not the best way.",
      "Because essentially, your manager is really trying to recall their perceived reality during the whole cycle, even before your self-assessment landed in his or her desk. Essentially, you are trying to present information to match with the reality that is already in your manager's mind.",
      "If you present something that is completely new — that is a risk. It's either: you've done something, but it's never in your manager's eye, or the impact is not in your manager's view — which is a problem. Or you are fabricating something — which is even worse.",
      "So the best way to make sure your impact is really in your manager's mind is: during all of the one-on-ones across the whole performance management cycle — being six months, or being a whole year — using all the one-on-ones to present your impact, to present the data you changed, to present the needle you moved.",
      "Only when you are doing those things, your manager will have a shared reality with you of what you have actually changed. And then your self-assessment will become a summary view of what's already in your manager's head. And that is the best way to making sure your self-assessment landed in the right way.",
      "Hope this helps.",
    ],
    keyPoints: [
      "A self-assessment that tells a new story is a risk — your manager already holds a cycle's worth of perceived reality.",
      "Use every one-on-one to build shared reality; the self-assessment should only be its summary.",
    ],
    linkedinCaption:
      "By the time you write your self-assessment, it's too late to tell a new story.\n\nWorking Theory, on camera — unscripted this time: your manager recalls a whole cycle of perceived reality. Build the shared reality in your one-on-ones, and let the self-assessment be the summary.\n\nFull episode + transcript: https://haoqian.co/videos/self-assessment\n\n#WorkingTheory #PerformanceReview",
    linkedinTags: ["WorkingTheory", "PerformanceReview"],
  },
  {
    slug: "the-accountable-person",
    series: "working-theory",
    sequence: 16,
    title: "The Accountable Person",
    status: "published",
    publishedAt: "2026-09-12",
    language: "en",
    durationSeconds: 67,
    hook: "Two words give away weak accountability: \"support\" and \"enable\".",
    summary:
      "Unscripted, spoken direct to camera. Hand someone the ownership of a project and listen to the reply. \"I will support it. I will guide it. I will enable it.\" Each of those sentences steps quietly out of the owner's seat: if the project fails, the person was only helping. The manager's job is to catch that moment and say it plainly — you are not supporting, you are not enabling, you own it, and you are the accountable person.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/the-accountable-person.mp4",
    aspect: "9:16",
    poster: "/videos/the-accountable-person/poster.jpg",
    captions: "/videos/the-accountable-person/captions.vtt",
    transcript: [
      "These two words reveal weak accountability. The first word is support. The second word is enable.",
      "Have you ever experienced this scenario, that when you repeatedly assign the ownership of a project to a person, this person is going to respond: 'I will support it.' 'I will guide it.' 'I will enable it.'",
      "By saying these sentences, meaning this person hasn't really positioned him or herself in the position as being responsible. Instead, this person is thinking: 'I'm trying to support, or guide, or help, or enable this thing from happening. But if this project, or program, or task didn't happen, it's not really my responsibility, because at the end of the day, I'm supporting it.'",
      "So as a manager, this is the moment you catch it and say: no. You are not supporting. You are not enabling. You own it. It's your responsibility to make sure this is successful, and you are the accountable person.",
    ],
    keyPoints: [
      "\"I'll support it\" and \"I'll enable it\" are the sound of someone stepping out of the owner's seat.",
      "Catch it in the moment and name it: you own it, you are the accountable person.",
    ],
    linkedinCaption:
      "Two words give away weak accountability: \"support\" and \"enable\".\n\nHand someone a project and hear \"I'll support it, I'll enable it\", and they have quietly stepped out of the owner's seat. If it fails, they were only helping. That is the moment to say it plainly: you own it, you are the accountable person.\n\nhttps://haoqian.co/videos/the-accountable-person\n\n#WorkingTheory #EngineeringLeadership",
    linkedinTags: ["WorkingTheory", "EngineeringLeadership"],
  },
  {
    slug: "calm-is-a-must",
    series: "working-theory",
    sequence: 17,
    title: "Calm Is a Must",
    status: "published",
    publishedAt: "2026-09-19",
    language: "en",
    durationSeconds: 56,
    hook: "The more senior you get, the more relaxed you have to be.",
    summary:
      "People think senior leaders look calm because they delegate more, or because they have seen it all. The real reason is survival. The higher you go, the more decisions land on you: harder ones, with less information and more at stake. A stressed brain makes bad calls, and that is physiology, not attitude: under stress the part of the brain that weighs options goes silent and the part that reacts takes over. So the moment the pressure goes up is exactly the moment to slow down.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/calm-is-a-must.mp4",
    aspect: "9:16",
    poster: "/videos/calm-is-a-must/poster.jpg",
    captions: "/videos/calm-is-a-must/captions.vtt",
    transcript: [
      "The more senior you get, the more relaxed you have to be.",
      "People think that's because you delegate more, or because you've seen it all. No. The real reason: it's the only way to survive.",
      "The higher you go, the more decisions land on you. Harder ones. Less information. More at stake.",
      "A stressed brain makes bad calls. That's physiology, not attitude. Under stress, the part of your brain that weighs options goes silent, and the part that reacts takes over. You stop weighing. You start reacting.",
      "So when the pressure goes up, that's exactly the moment to slow down.",
      "Calm isn't the reward for being senior. Calm is a must.",
    ],
    keyPoints: [
      "Seniority multiplies decisions: harder ones, with less information and more at stake.",
      "Stress switches the brain from weighing to reacting, so calm is a working condition, not a perk.",
    ],
    linkedinCaption:
      "The more senior you get, the more relaxed you have to be.\n\nPeople think it's because you delegate more, or because you've seen it all. The real reason: the higher you go, the more decisions land on you, and a stressed brain makes bad calls. That's physiology, not attitude. When the pressure goes up, that's exactly the moment to slow down.\n\nhttps://haoqian.co/videos/calm-is-a-must\n\n#WorkingTheory #EngineeringLeadership",
    linkedinTags: ["WorkingTheory", "EngineeringLeadership"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7506953694341419009/",
  },
  {
    slug: "three-layers-of-resources",
    series: "working-theory",
    sequence: 18,
    title: "Three Layers of Resources",
    status: "published",
    publishedAt: "2026-09-21",
    language: "en",
    durationSeconds: 85,
    hook: "You have three layers of resources. Ask yourself how much you have left today, from easy to hard.",
    summary:
      "Before taking on one more thing, check three layers, from easy to hard. Time is the easy one: three hours left, a two-hour task, do it or push it. Thinking is harder: three hours on the clock is not three hours of thinking, and nobody thinks for eight hours even in an eight-hour day, so ask whether the decision is today's or tomorrow's. The hardest layer is emotional reserve. Hard conversations, performance management, escalations, conflicts and urgencies all draw from it, and most people never check the balance. Some things cannot be done today simply because that reserve is spent.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/three-layers-of-resources.mp4",
    aspect: "9:16",
    poster: "/videos/three-layers-of-resources/poster.jpg",
    captions: "/videos/three-layers-of-resources/captions.vtt",
    transcript: [
      "You have three layers of resources you have to ask yourself: how much I have left today? From easy to hard.",
      "The first layer is time. It's easy to think: I still have three hours until I wrap up the day, and I have a critical task that I have to finish. Easy. Just take two hours, so I can finish them. I don't have enough time for this for today, so I'll push it tomorrow.",
      "The second layer is about thinking. You have three hours left. It doesn't mean you can think for three hours. Nobody can think for eight hours a day, even if you have 8 working hours a day. Do I have to think this problem, make a decision today, or is that a tomorrow problem?",
      "The third layer is emotional resource. It's the hard one. It's hard to gauge. A lot of people don't even realize it. Because hard conversations, performance management conversations, escalations, conflicts, urgencies, they all cost you emotional resources.",
      "So this is the time you ask yourself: I do have time today. I do have thinking power today. Do I still have enough emotional resources today? Maybe some of the things couldn't be done today, simply because you don't have enough emotional reserve.",
      "So these are the three layers of things you ask yourself, and you can make better decisions at the right time.",
    ],
    keyPoints: [
      "Time, thinking, emotional reserve: three budgets, checked from the easiest to the hardest.",
      "Hard conversations, escalations and conflicts all spend emotional reserve; when it is gone, the right call is tomorrow.",
    ],
    linkedinCaption:
      "Before you take on one more thing today, check three layers of resources, from easy to hard.\n\nTime is the easy one. Thinking is harder: nobody can think for eight hours, even in an eight-hour day. The hardest is emotional reserve. Hard conversations, escalations and conflicts all draw from it, and most people never check the balance.\n\nhttps://haoqian.co/videos/three-layers-of-resources\n\n#WorkingTheory #EngineeringLeadership",
    linkedinTags: ["WorkingTheory", "EngineeringLeadership"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7507710445550555136/",
  },
  {
    slug: "muscle-memory-in-the-age-of-ai",
    series: "working-theory",
    sequence: 19,
    title: "Muscle Memory in the Age of AI",
    status: "published",
    publishedAt: "2026-09-25",
    language: "en",
    durationSeconds: 97,
    hook: "Stop building for clients you don't have.",
    summary:
      "Hao builds apps and websites for a few paying clients: brokers, restaurant owners, accountants. For a decade his muscle memory was SaaS: extendable APIs, schemas that survive multiple tenants, every side project built as if many customers would one day share it. That assumption no longer holds. When the next client reaches out, nothing has to be injected into an existing system and no code has to be reused; a new system from scratch takes days, so it can be hard-coded for one person, one business, one entity. The question the episode leaves open: in the age of AI, which muscle memories do we need to change?",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/muscle-memory-in-the-age-of-ai.mp4",
    aspect: "9:16",
    poster: "/videos/muscle-memory-in-the-age-of-ai/poster.jpg",
    captions: "/videos/muscle-memory-in-the-age-of-ai/captions.vtt",
    transcript: [
      "What muscle memories do we need to change in the age of AI?",
      "I built some apps and websites for a few clients, for a small fee: brokers, restaurant owners, accountants. I find myself building the system under the assumption that eventually this website and the systems will be used by multiple clients. For example, when I design the API, I make sure they are very extendable. Basically, I was always building a SaaS as an assumption, which is true for the last decade.",
      "But recently, I realized that this is not the case anymore. When the next restaurant owner, next broker, next accountant reach out to me, I simply don't have to inject his or her data into any existing system anymore. I don't have to reuse any of the existing code. I can simply build a new one.",
      "Because the cost of building something new is so low these days, we can afford to build something from scratch very fast. We're talking about days, or maximum weeks, and then the new client will have a working system. And as a result, we can hard-code a lot of things in the system, assuming that the website, the app, the system is only forever going to be used by one person, one business, one entity.",
      "So ask ourselves this question: in the age of AI, what muscle memories do we need to change?",
    ],
    keyPoints: [
      "The SaaS reflex (extendable APIs, multi-tenant schemas) was built for a world where new systems were expensive.",
      "When a new system takes days, one client can get one system, hard-coded, and the sharing assumption goes away.",
    ],
    linkedinCaption:
      "Stop building for clients you don't have.\n\nFor a decade my muscle memory was SaaS: extendable APIs, multi-tenant schemas, every side project built as if a hundred customers would share it. In the age of AI, a new system for a new client takes days, so I hard-code for one person, one business, one entity. What muscle memory are you changing?\n\nhttps://haoqian.co/videos/muscle-memory-in-the-age-of-ai\n\n#WorkingTheory #AI\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "AI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7509227221585203200/",
  },
  {
    slug: "ai-emotion-filter",
    series: "working-theory",
    sequence: 20,
    title: "AI as My Emotion Filter",
    status: "published",
    publishedAt: "2026-09-28",
    language: "en",
    durationSeconds: 90,
    hook: "I let AI filter my anger before it reaches anyone.",
    summary:
      "Do you want a personal assistant who catches you every time you get emotional and stops you from saying stupid things? Hao does. When someone breaks a promise again, or tells others something that never happened, he talks to AI first, by voice, with the raw emotion and the facts. Then one request: filter out the emotion, keep the facts, format the message. What goes out, in writing or in person, is the same information, delivered without hurting anyone.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/ai-emotion-filter.mp4",
    aspect: "9:16",
    poster: "/videos/ai-emotion-filter/poster.jpg",
    captions: "/videos/ai-emotion-filter/captions.vtt",
    transcript: [
      "Do you want a personal assistant who's going to catch you every time when you become emotional? Stop you from saying stupid things? I do.",
      "Recently I've been using AI as this personal assistant. When I feel myself become emotional, frustrated, angry, I use voice input to talk to AI directly, with the raw emotion. For example: 'Why did you break this promise again?' 'Why did you tell somebody else something that never happened?'",
      "You usually become angry when you see these kinds of things, but you don't want to bring that anger to people directly, in a work context. So instead, I use AI. I just talk to it with the raw emotion, with some information. And then I ask AI, candidly: 'Can you please filter out the emotion, just leave the facts, and format the message?'",
      "In this way, I can send the message without the emotion, only facts left, to the people, in writing or verbally. So in this way I can still deliver the message, I can still deliver the information, without hurting people.",
      "So this is my small tip of using AI as a personal assistant to filter raw emotions. Do you have any similar experiences?",
    ],
    keyPoints: [
      "Say it raw to AI first, by voice, anger included; never to the person.",
      "One request: filter out the emotion, keep the facts, format the message. Same information, nobody hurt.",
    ],
    linkedinCaption:
      "I let AI filter my anger before it reaches anyone.\n\nWhen someone breaks a promise again, I talk to AI first, with the raw emotion and the facts. Then one request: filter out the emotion, keep the facts, format the message. What goes out is the same information, delivered without hurting anyone. What do you let AI filter for you?\n\nhttps://haoqian.co/videos/ai-emotion-filter\n\n#WorkingTheory #AI\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "AI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7510300754734305280/",
  },
  {
    slug: "keyboard-is-a-decoration",
    series: "working-theory",
    sequence: 21,
    title: "My Keyboard Is a Decoration",
    status: "published",
    publishedAt: "2026-09-30",
    language: "en",
    durationSeconds: 136,
    hook: "My keyboard has become a decoration.",
    summary:
      "In the last few months Hao dictated more than 135,000 words outside of work, and about twice that through voice control. With AI on the other end there is no need to type precisely: say the rough ideas, the rough meaning, and let AI format them. A real example: a few-hundred-word Slack reply that used to take 15 to 20 minutes, spoken as three rough points, came back 20 seconds later as a well-formatted message full of context pulled from previous conversations.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/keyboard-is-a-decoration.mp4",
    aspect: "9:16",
    poster: "/videos/keyboard-is-a-decoration/poster.jpg",
    captions: "/videos/keyboard-is-a-decoration/captions.vtt",
    transcript: [
      "My keyboard has become a decoration. Recently, I've been using voice input and AI together, to replace my keyboard. In the last few months, I've dictated more than 130,000 English words, and that's outside of work. If you count all of the words I typed in using voice control, that's probably twice as much as that.",
      "AI being able to comprehend, understand what you mean exactly, there is no need to type precisely. You can basically use voice control to tell the rough ideas, the rough meaning, to AI, and they can format the ideas in the perfect sense.",
      "Let's take a real example. This morning, I need to reply a Slack message. Probably a few hundred words. In the past, it's going to take 15 to 20 minutes to reply. But instead, I say these sentences to AI, via voice control: 'Help me reply to these Slack messages. Don't send anything. Just draft the message. There are three things I want to deliver to the person. First thing is, I agree that this is a true customer experience problem that we need to prioritize to fix immediately. The second thing is, I don't think we need a full analysis before we start fixing anything, because out of these many problems, there are a few low-hanging fruit there that we can pretty much start fixing straight away. The third thing is, we should involve Bob Smith from the other team into this area, because he has done recent analysis in this area.'",
      "And that's it. 20 seconds later, there is a very well formatted message, full of context, a lot of information pulled from previous conversations injected into the message, delivered in three points, to my colleague.",
      "So this is my two cents of how to use AI to increase your productivity, to manage better in the age of AI.",
    ],
    keyPoints: [
      "With AI reading the intent, dictation only needs the rough idea; the formatting is AI's job.",
      "A three-point Slack reply: 20 seconds spoken instead of 20 minutes typed.",
    ],
    linkedinCaption:
      "My keyboard has become a decoration.\n\nIn the last few months I dictated 135,795 words outside of work (Wispr Flow counted), and about twice that through voice control. With AI on the other end there is no need to type precisely: say the rough ideas, let it format. This morning a few-hundred-word Slack reply, three points, took 20 seconds instead of 20 minutes. When did you last type a long message?\n\nhttps://haoqian.co/videos/keyboard-is-a-decoration\n\n#WorkingTheory #AI\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "AI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7511031903429451777/",
  },
  {
    slug: "pushed-harder",
    series: "working-theory",
    sequence: 22,
    title: "I Pushed Harder. It Got Worse.",
    status: "published",
    publishedAt: "2026-10-04",
    language: "en",
    durationSeconds: 54,
    hook: "I pushed harder to solve a customer problem, and ended up making collaboration harder.",
    summary:
      "Hao once asked sibling teams to commit capacity for a customer problem, and kept pushing before he understood their priorities; their leaders were already stretched. The reason it backfired is a matter of visibility: we know every detail of our own problem, so it feels bigger and more urgent, and we know far less about other teams' problems, so they seem less important. The more senior we become, the more effort it takes to see those other perspectives, and the question to ask before pushing for commitment is what matters most for the organization.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/pushed-harder.mp4",
    aspect: "9:16",
    poster: "/videos/pushed-harder/poster.jpg",
    captions: "/videos/pushed-harder/captions.vtt",
    transcript: [
      "I pushed harder to solve a customer problem, and ended up making collaboration harder. I was asking sibling teams to commit capacity. Their leaders were already stretched, and I kept pushing before I really understood their priorities.",
      "We focus on our own problems. We know all the details, so they feel bigger and more urgent. But we don't have the same visibility into other teams' problems. They can seem less important, simply because we know less about them.",
      "As we become more senior, we need to make an extra effort to understand those other perspectives. So before pushing for commitment, ask: Can we understand the problems we are trying to solve, and work out what matters most for the organization?",
    ],
    keyPoints: [
      "Our own problem feels bigger and more urgent because we know all its details; other teams' problems look smaller only because we know less about them.",
      "Before pushing for commitment, ask what matters most for the organization.",
    ],
    linkedinCaption:
      "A while ago I pushed other teams hard to fix a customer problem.\n\nI got tension instead of help.\n\nAt the time I thought the problem was obvious, so the answer should be too. Why wouldn't they just commit?\n\nLooking back, my problem wasn't bigger than theirs. I just knew mine better.\n\n50 seconds on what I ask first now.\n\nWhat's the first thing you ask another team before you ask for their time?\n\nhttps://haoqian.co/videos/pushed-harder\n\n#WorkingTheory #Leadership\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "Leadership"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7512467962390409216/",
  },
  {
    slug: "cognitive-defusion",
    series: "working-theory",
    sequence: 23,
    title: "The Day You Get Laid Off",
    status: "published",
    publishedAt: "2026-11-02",
    language: "en",
    durationSeconds: 205,
    hook: "I saw Microsoft is doing layoffs. It's pretty stressful.",
    summary:
      "Hao has been through two rounds of layoffs in big tech without being impacted, and he remembers the days: the lady crying on the sofa, people hugging in meeting rooms, the email that says your role is impacted and the systems that lock a few hours later. With Microsoft cutting again, he shares the technique therapists give their clients for that moment, cognitive defusion: the ability to observe a thought instead of believing it is reality. Two sentences carry it, \"I am doomed\" and \"I notice I have a thought that I am doomed\". He walks it through the layoff chain of thoughts (no job, mortgage, tuition, misery) against what actually happened to the colleagues who were laid off, and through a homework night with his kid. The English remake of the 小红书 episode, built in the same graphics language.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/cognitive-defusion.mp4",
    aspect: "9:16",
    poster: "/videos/cognitive-defusion/poster.jpg",
    captions: "/videos/cognitive-defusion/captions.vtt",
    transcript: [
      "I saw Microsoft is doing layoffs. It's pretty stressful. I've been through two rounds of layoffs. Luckily, I wasn't impacted either time. However, I remember those days. I remember the lady crying on the sofa, apparently impacted. I remember people hugging each other in meeting rooms. Looks like they were saying goodbye to each other. It's pretty hard to watch.",
      "In big tech, layoffs happen pretty fast. You get an email saying your role is impacted, and a few hours later, you are locked out of all the systems. That's it.",
      "So today, I want to share a small technique that therapists, counsellors and psychologists introduce to their clients to help them manage similar stressful situations. It's called cognitive defusion. Essentially, it's the ability to observe your thoughts instead of believing they are reality. It's the ability to differentiate reality and imagined emotions.",
      "Let's use the layoffs as an example. When we see the email, \"your role is impacted\", it's very stressful. And sometimes there is a chain of thoughts that happens lightning fast in our head. I lost my job. I won't be able to find a job anytime soon. I cannot pay my mortgage. I cannot pay my kid's tuition fees. My life is miserable. All of this happens pretty fast because the threat centre in our head got triggered. And we believe these are reality. However, if you think about it, none of this has to be true. You might get a job pretty soon. In fact, a lot of my former colleagues got impacted, found a job pretty soon, and they even found better jobs. In fact, a lot of them advanced their career as a result of being laid off.",
      "So the key difference is two sentences. One is: \"I am doomed.\" The other is: \"I notice that I have a thought that I am doomed.\" Did you see the difference? Saying \"I am doomed\", you are describing a reality, you are describing a fact that you are doomed. But when you say \"I have a thought: I am doomed\", you are noticing that you have a thought, but it might not be true. It might be imagined.",
      "So we can see another example when we are helping our kid with homework. Sometimes you see it's so easy and they cannot do it well. Sometimes they fight, and sometimes I do have the train of thought that they cannot even do the easy homework. What about the hard ones? What about exams? What about university? What about career? They might end up having a really bad career. That's stressful. Now I'm even laughing thinking about this. But in that particular moment, you get very stressed and you believe your kid is going to have a bad career. So using cognitive defusion as a technique, we should tell ourselves in that particular moment: \"I have a thought that my kid is going to have a bad career. But this is not a reality, because it's something generated by my head in a stressful situation.\"",
      "So today I'm sharing this technique called cognitive defusion, in the hope that we can use it to deal with the ups and downs that life throws at us."
    ],
    keyPoints: [
      "Cognitive defusion: observe the thought instead of believing it is reality; stress makes the brain hand you a chain of thoughts lightning fast, and you take it as fact.",
      "\"I am doomed\" describes a fact; \"I notice I have a thought that I am doomed\" leaves room for it to be untrue — and for most laid-off colleagues it was: they found jobs, often better ones.",
    ],
    linkedinCaption:
      "I've been through two rounds of layoffs in big tech. I wasn't impacted either time, but I remember the lady crying on the sofa.\n\nMicrosoft is cutting again, and the same chain of thoughts runs in a lot of heads this week: I lost my job → no job soon → mortgage → tuition → my life is miserable. Lightning fast. And we believe it.\n\nTherapists teach one small technique for exactly that moment. It's called cognitive defusion, and the whole thing lives in two sentences:\n\n\"I am doomed.\"\n\"I notice I have a thought that I am doomed.\"\n\nSame words. The second one leaves a gap, and in the gap you can check whether the thought is a fact. For most of the colleagues I saw laid off, it wasn't: they found jobs, often better ones.\n\nThree minutes, with the two moments I catch myself doing it: a layoff email, and my kid's homework.\n\nWhat's the thought your brain hands you on a bad day?\n\nhttps://haoqian.co/videos/cognitive-defusion\n\n#WorkingTheory #Leadership\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinPublishedUrl:
      "https://www.linkedin.com/posts/hao-qian-9ab0b04b_workingtheory-leadership-ugcPost-7522960382462763008-3kW-/",
    linkedinTags: ["WorkingTheory", "Leadership"],
    signals: {
      recordedAt: "2026-11-09",
      reach: 11523,
      responses: 13,
      inbound:
        "47 profile viewers from the post (5 recruiters, 5 at Microsoft), +5 followers. Reached the people it is about: Microsoft 20%, Greater Seattle 20%, Senior 40%.",
      note: "Breakout: 14× the previous episode record (792); 92% out-of-network. 5,235 video views, 26s average watch, 38h total watch time, 10 saves.",
    },
  },
  {
    slug: "one-thing-today",
    series: "working-theory",
    sequence: 24,
    title: "One Thing Today",
    status: "published",
    publishedAt: "2026-11-10",
    language: "en",
    durationSeconds: 134,
    hook: "I'm lying down, too lazy to get up, and I played with something tonight.",
    summary:
      "A builder's share, filmed on a beanbag. Hao makes short Chinese videos about food, exercise and stress, and one evening he wondered what a viewer does after watching one. Five spoken prompts later, half Chinese and half English, an AI agent had built One Thing Today: a deck of cartoon cards, one a day, each a small thing to do taken from one episode. The film walks through the whole conversation and the live page.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/one-thing-today.mp4",
    aspect: "9:16",
    poster: "/videos/one-thing-today/poster.jpg",
    captions: "/videos/one-thing-today/captions.vtt",
    transcript: [
      "Hey, I'm lying down, and I'm too lazy to get up for this one. I played with something tonight, and I want to show you, because it was fun. A bit of context: I make short videos in Chinese on RedNote about food, exercise, and stress.",
      "More than 40 episodes so far. And tonight, I wondered: after someone watches one episode, then what? So I opened the chat and just started asking. Let me show you the whole conversation.",
      "I started with no plan. I just asked: I help people eat, move, and feel a bit better. What else could we make? It came back with thirteen ideas.",
      "One was a goldfish tank that fills up when you drink water. I picked this one: turn the 40 videos into something you can actually use. You can see I mix Chinese and English. That's just how I talk. I use voice input.",
      "It suggested one card a day: one small thing to do, from one video. Then I asked to see it. Not how to build it, just what it would look like. This is what came back.",
      "I liked the layout, but the cards felt a bit plain. So I asked for more detail, more cartoon. And look, the coffee mug is falling asleep. That one is \"no coffee after 3 p.m.\" I was actually impressed by how creative the agent is.",
      "And then I said, in Chinese: \"OK, looks good. Build it and put it online.\" And I went to do something else. Actually, the \"something else\" is creating a plan to create this video.",
      "The whole chat was about 20 minutes. Then it kept working on its own for about half an hour. And this is it now. You flip today's card, and you get one small thing to do. That's it.",
      "That's what I wanted to show you. It's a lot of fun, right? If you want to flip a card, it's at this URL. It's in Chinese, but the cartoon speaks every language. If you made something small like this, show me.",
      "I'd like to see it as well.",
    ],
    keyPoints: [
      "Five spoken prompts, about twenty minutes of chat, then half an hour of the agent working on its own.",
      "Ask to see it before you ask how to build it: \"don't tell me how, show me what it would look like.\"",
      "The result is haoqian.co/today: one card a day, one small thing to do, from one episode.",
    ],
    linkedinCaption:
      "I was lying on a beanbag tonight, too lazy to get up, and I ended up making something fun.\n\nA bit of context: I make short videos in Chinese on RedNote (小红书) about food, exercise and stress. More than forty so far. And tonight I wondered: after someone watches one, then what?\n\nSo I opened a chat and just started asking. Five prompts, by voice, half Chinese and half English:\n\n1. I help people eat, move and feel a bit better. What else could we make?\n2. Turn the 40 videos into something you can actually use. Get me a plan.\n3. Don't tell me how to build it. Show me what it would look like.\n4. The cards feel a bit plain. More detail, more cartoon.\n5. OK, looks good. Build it and put it online.\n\nThe whole chat was about twenty minutes. Then it kept working on its own for half an hour, while I planned this video one tab over.\n\nWhat came out is a deck of cards: one card a day, one small thing to do, each taken from one episode. One of them is a coffee mug falling asleep. That's \"no coffee after 3 p.m.\"\n\nFlip one here (English edition): https://haoqian.co/today/en\nThe code of the whole site is public: https://github.com/qianhaopower/hao-qian-advisory\n\nHave you made something small like this lately? Show me.\n\n#WorkingTheory #BuildingWithAI\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "BuildingWithAI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7525882233962905600/",
    credits: [
      {
        label: "Music",
        text: "“Bossa Antigua” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "adding-google-analytics",
    series: "working-theory",
    sequence: 25,
    title: "Adding Google Analytics",
    status: "published",
    publishedAt: "2026-11-15",
    language: "en",
    durationSeconds: 582,
    hook: "Okay, let's add some analytics to my personal website. I haven't rehearsed anything.",
    summary:
      "One unrehearsed take, start to finish: Hao adds a visitor counter (Google Analytics 4) to haoqian.co. He talks, Claude Code writes the code, and he does the part only he can do: find the right buttons in Google Analytics and create the account. The 24 minutes on the clock run just under ten on screen, because the quiet stretches are fast-forwarded and every fast-forward says what it skips. It ends on Realtime: two active users, and one of them is definitely him.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/adding-google-analytics.mp4",
    aspect: "9:16",
    poster: "/videos/adding-google-analytics/poster.jpg",
    captions: "/videos/adding-google-analytics/captions.vtt",
    transcript: [
      "Okay, let's add some analytics to my personal website. I haven't rehearsed anything. Literally, this is, like, fresh, with zero preparation. And this is my personal website.",
      "Trust. Open Claude Code. And this is my repository, and we can start a new session. And literally, here is the prompt.",
      "Prompt, spoken to Claude Code: “Let's add a Google Analytics to this repository. I don't have a particular thing to track in my mind. Maybe who clicked on it? Who viewed what? Maybe some page tracking. I don't think real-time user is important, because essentially I'll just use this one as a fun project, right? You can come up with some suggestion, come up with a plan, tell me what to do. I know I need to create the projects in Google Analytics, and you do your part. Basically, come up with a plan, don't do anything yet, and just come up with a plan for me to review.”",
      "So it's loading, and you can see there are a couple of threads going on while it's loading, and I can briefly talk about it. This is the thread I'm doing a lot of the RedNote video editing. Maybe for those of you who haven't used Wispr that much: this one is definitely a paid service, but there is a decent allowance with the unpaid one, and I've been using this one quite a lot.",
      "Literally, I press the Control key and I talk about the prompts, right? Anyway, it's come back in Chinese, because I've used a lot of Chinese here, but that is fine, right?",
      "Prompt, spoken to Claude Code: “Okay, can you give me a step-by-step, very concrete things for the seven things I need to do? And you can do what you need to do. And when I generated a Measurement ID, I will paste it into the running thread, and you can use it, right? I think that's pretty much it. Go for it.”",
      "Looks like there are four things I need to do. Cookies: you can do as you say. Yeah, the commercial one, this one… don't track it, that's others'. Yeah, you can exclude my own click, because basically that's going to be all me clicking, right?",
      "So first, I'll open the Google Analytics. I should have some websites already going, but it doesn't matter. It basically said to create a property. I have zero idea of how to create a property. Let me have a look.",
      "How can I create…? Because I'm in another website, right? Because this is my friend's website.",
      "Prompt, spoken to Claude Code: “And tell me how to create an account in Google Analytics. I couldn't find the button. Currently, I'm in another account.”",
      "Meanwhile, maybe I can copy this one and just search it, because Gemini should be able to find it, right? “Profile image, top right corner of Google Analytics.” Let's see. “Add account” — found it, right? See, this is the beauty of Gemini.",
      "Oh, why is it asking me to log in again? Doesn't make sense. Maybe that is… oh, I got it wrong, right? Because essentially I'm adding an account for the Google login, so this is a mistake.",
      "Okay, we need to find out how to create an account. Admin… ah, got it. Here. So this one. Great, found it. That's it. Choose your business objective.",
      "“Have fun”? Is there a “have fun” thing? Understand the web traffic, and that's pretty much it. Terms… of course nobody read it, and nobody rejected it. Start collecting data. I have been using voice input so much, and it's so hard to type these days.",
      "Stream ID, Measurement ID… I think that's okay. Even this is public, it doesn't really matter. Small trick: I'll sometimes copy this one, because obviously the AI can read the things. Sometimes this translation is pretty fun, right?",
      "Essentially, it's just translated a lot of the English directly to Chinese, like, literally, “headless” is “wu tou”, like “no head”, which is crazy. Oh, by the way, because the AI is going to push, and once it's pushed, it's in the repository on GitHub.",
      "So this one, right? And basically I've configured: any automatic push to this repository is going to trigger the AWS Amplify build. This is the commits, right? See, this is roughly a few minutes ago.",
      "And meanwhile, while we're waiting for deploying, we can have a quick look at how the Amplify is set up. I should be able to see the Amplify building if I'm fast enough, because it only takes a minute or less, right? No, this is my balloon.",
      "Okay, while we're on this, we can have a look. This is a balloon website. Yeah, this is me. Like, creating a balloon business, but it's making absolutely zero dollars.",
      "No customer at all. It's like my fun. But anyway, the reason we only see one balloon website, not the real website, is it's in the wrong region. All the other things are in ap-southeast-2, which is the Sydney region.",
      "And there are a whole bunch of things. This one… oh no, this is a business one. This one. This one, right? Deploying. See, I beat it. So it's still going.",
      "Oh yeah, this one, right? So you see, roughly it takes like two minutes-ish, and this is probably a minute left. And the Claude here is polling every 30 seconds, so that means once this one build finishes, it's going to detect it, and then it's going to tell me: “Hey, deployment finished.”",
      "Also, this one is the one that costs the most dollars for my Amplify. Like, if you don't use it, it costs you nothing, and when you build, it costs you build minutes. Yeah. But anyway, I think it's about to finish. This one should tell us.",
      "Yeah, I think it's already finished, right? Because sometimes the console UI is slightly delayed. You can see, even this one is still “deploying”, the Claude already started the next step. Okay, let's continue to see what the AI is doing.",
      "You can see “click Videos”. You can see there's a whole bunch of awaits there, and it's trying to check what the newly deployed website looks like. But anyway, see, it comes back, right? Basically saying: done.",
      "“I'm using real browser and it accepted this one”, blah, blah, blah. What do you need to do, right? Okay, they say: check this one. It asked me to use my phone, which I'm going to grab. I'll click around a little bit, which I'm doing now, using my phone.",
      "Yep, I'll click around. Yeah. And then let's see the real time. And I see “No data received from the website.” Oh, see? Active users in the last 30 minutes: two. Oh, Sydney. Must be on the VPN or something, I don't know.",
      "Anyway, it detected something from Sydney, which I don't think is right, unless there is a real person doing this from Sydney. I don't think so. And this must be definitely me.",
      "To be honest, I don't think anyone is going to click on this website for a long, long time. But anyway, I hope you enjoyed the video, and thanks for watching.",
    ],
    keyPoints: [
      "Start with \"come up with a plan, don't do anything yet\": the plan came back with four questions worth answering (cookies, leaving out his own clicks).",
      "The agent writes the code; the human does the accounts and the clicking only a human can do, and asks another AI for directions when a button hides.",
      "Push to GitHub, Amplify builds, and the agent opens the live site in a real browser to check its own work.",
    ],
    linkedinCaption:
      "Adding Google Analytics to my personal website: the whole thing, start to finish.\n\nOne take, nothing rehearsed. On the clock it ran from 2:01 pm to 2:25 pm; the video is just under ten minutes, because the quiet stretches are fast-forwarded (the speed, and what is being skipped, is on screen).\n\nI talk, Claude Code writes the code, and I do the part only I can do: click through Google Analytics and create the account.\n\nWhat you'll see:\n\n1. The prompt, spoken rather than typed (voice typing): \"come up with a plan, don't do anything yet\"\n2. The plan, and the four questions it asked back (cookies, leaving out my own clicks…)\n3. Me not finding the \"create account\" button, and asking two AIs for directions\n4. The Measurement ID pasted back, then commit and push\n5. GitHub to AWS Amplify, and the build\n6. Claude opening the live site in a real browser to check its own work\n7. Realtime: 2 active users. \"This must be definitely me.\"\n\nA few things on screen are blurred on purpose: account details, and a friend's shop that my Analytics login opened on first.\n\nThe site: haoqian.co\nThe code is public: github.com/qianhaopower/hao-qian-advisory\n\nMusic: \"Bossa Antigua\" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0",
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7527657125490098176/",
    credits: [
      {
        label: "Music",
        text: "“Bossa Antigua” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "positive-feedback",
    series: "working-theory",
    sequence: 26,
    title: "My 7-Year-Old Gave Me Feedback",
    status: "published",
    publishedAt: "2026-12-01",
    language: "en",
    durationSeconds: 63,
    hook: "This is how my 7-year-old daughter, using positive feedback, changed her 40-year-old dad.",
    summary:
      "Hao's daughter told him he spreads jam better than she does; the next morning he caught himself spreading her toast even smoother, hoping to hear it again. One minute on how powerful positive feedback is, how busy people forget to give it, and the rule he took from the jam toast: when you see good behaviour, at work or in life, say it, in public and out loud. You never know what it gets you; at minimum you brighten somebody's day.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/positive-feedback.mp4",
    aspect: "9:16",
    poster: "/videos/positive-feedback/poster.jpg",
    captions: "/videos/positive-feedback/captions.vtt",
    transcript: [
      "This is how my 7-year-old daughter, using positive feedback, changed her 40-year-old dad.",
      "This morning, I was spreading jam on a piece of toast for my daughter. All of a sudden, I remembered she told me yesterday: \"Dad, you spread the jam much better than I do.\" And then I found myself trying really hard to spread the jam even smoother, because I really want to hear her praise me again.",
      "This is how powerful positive feedback can be. We all know positive feedback can encourage good behaviour. But because we are so busy, a lot of the time we simply forget.",
      "So next time, when you see some good behaviour, at work, in life, say it. Say it in public, and say it loud. Because you never know what you can get out of positive feedback. Or at minimum, you might brighten somebody's day."
    ],
    keyPoints: [
      "Positive feedback changes behaviour even in the one giving it no thought: one sentence from a 7-year-old had her dad working harder on the toast.",
      "We all know it works and forget to give it; when you see good behaviour, say it, in public and out loud.",
    ],
    linkedinCaption:
      "My 7-year-old changed my behaviour with one sentence, and she wasn't even trying.\n\nYesterday she said: \"Dad, you spread the jam much better than I do.\"\n\nThis morning I caught myself working really hard on her toast. Spreading it smoother. Hoping to hear it again.\n\nThat's positive feedback doing its job on a 40-year-old. We all know it works. We're just too busy to say it.\n\nOne minute on the jam toast, and the only rule I took from it: when you see good work, say it. In public. Out loud.\n\nWho did you praise out loud this week?\n\nhttps://haoqian.co/videos/positive-feedback\n\n#WorkingTheory #Leadership\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinPublishedUrl:
      "https://www.linkedin.com/posts/hao-qian-9ab0b04b_workingtheory-leadership-ugcPost-7533466271921733632-05HJ/",
    linkedinTags: ["WorkingTheory", "Leadership"],
  },
  {
    slug: "managers-code-again",
    series: "working-theory",
    sequence: 27,
    title: "Managers, You Can Code Again",
    status: "published",
    publishedAt: "2026-12-05",
    language: "en",
    durationSeconds: 117,
    hook: "It's the best time for IT managers to pick up their keyboards and start writing code again.",
    summary:
      "Most engineering managers stopped coding when the job filled up with one-on-ones, urgent messages and incidents. Hao's case is that the same job trained the two skills working with AI agents asks for. Context switching: driving twenty agents that each want your attention is a manager's ordinary day. And patterns: when to add a test, when the cost is about to climb, when reliability will drop, when an incident is getting worse. The agents take the details, you catch the signals. You no longer need to remember what a factory method looks like; have the agent write it, then review the code. An invitation rather than a warning: pick up the keyboard, or use your voice, and start coding again.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/managers-code-again.mp4",
    aspect: "9:16",
    poster: "/videos/managers-code-again/poster.jpg",
    captions: "/videos/managers-code-again/captions.vtt",
    transcript: [
      "It's the best time for IT managers to pick up their keyboards and start writing code again. Why? Because we have two superpowers. The first one is context switching, the second one is patterns in our head, and both are necessary in the age of AI.",
      "Because as managers, we are forced to context switch very frequently. What is my next one-on-one? I have to think about the previous one-on-one things. What is this Slack message saying? It's a text wall, and I have to reply in a few minutes because it sounds urgent. Constantly, we load things into our head and deal with emergencies. This is exactly what's needed when you're driving an army of agents. Imagine you have 20 agents running, and a lot of them need your attention, and you switch contexts in your head to check what is going on in each of them. You are using your muscle memory of context switching.",
      "The second thing is about patterns. We might not know the details of the code as well as others. However, we know patterns: when to apply a test, when the cost is likely going to increase, when it is likely the reliability is going to drop, so we have to pay special attention, what are the signals that the incident is deteriorating, so we have to do something immediately. These patterns will help us in the age of AI very fast, because essentially you can offload a lot of details to the agents, and you can pick up the signal for the patterns. You know exactly when to push the tests to the left, so you're not relying on customers to detect your problems.",
      "You don't really have to know what a factory method design pattern is in detail anymore, because you can force your agents to do it, and then you review the code. So with these two superpowers, it's the best time for managers to pick up your keyboards, or use voice input, to start coding again.",
    ],
    keyPoints: [
      "Context switching is a manager's muscle memory, and it is exactly what running many agents at once asks for.",
      "Managers may not know the details of the code, but they know the patterns: when to add a test, when cost or reliability is about to move, when an incident is getting worse. The agents take the details; you catch the signals.",
      "You do not need the syntax back: have the agent write it, then review the code.",
    ],
    linkedinCaption:
      "I'm an engineering manager, and I'm writing code again.\n\nNot because I suddenly remembered all the syntax. I haven't.\n\nIt's because the job has been training us for this without telling us.\n\nTwo things managers already do all day:\n\n1. Context switching.\nThe next one-on-one. The long Slack message that sounds urgent. The incident.\nRunning 20 AI agents feels a lot like that.\n\n2. Knowing patterns.\nWhen to add a test. When the cost is about to climb. When an incident is getting worse.\nThe agents take the details. You catch the signals.\n\nSo if you stopped coding years ago, you are less rusty than you think.\nAsk the agent to write it. Then review it.\n\nTwo minutes on why this is a good time to pick up the keyboard again (or just talk to it).\n\nIf you did, what would you build first?\n\nhttps://haoqian.co/videos/managers-code-again\n\n#WorkingTheory #Leadership #AI\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "Leadership", "AI"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/posts/hao-qian-9ab0b04b_workingtheory-leadership-ai-ugcPost-7534940202968973312-CcJa/",
  },
  {
    slug: "why-learn-anything",
    series: "working-theory",
    sequence: 28,
    title: "Why Learn Anything?",
    status: "published",
    publishedAt: "2026-12-14",
    language: "en",
    durationSeconds: 549,
    hook: "I'm on holiday on the Gold Coast, and I cannot stop thinking about how fast my life is changing due to AI.",
    summary:
      "A holiday special, spoken without a script on a hotel terrace at night. An hour earlier Hao had said one sentence to an AI on the beach and come back to a finished Rubik's Cube trainer, so he asks the question he keeps hearing: why learn anything? He walks through what he spent years learning, the library book on prompting that aged in a year, his tax and his financial planner, and the cube. His answer: nobody can predict this, because it is the first time intelligence can be mass-produced, so stop worrying about what to learn and do three things instead. Build something you like, look after your body, and keep the ability to learn fast.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/why-learn-anything.mp4",
    aspect: "9:16",
    poster: "/videos/why-learn-anything/poster.jpg",
    captions: "/videos/why-learn-anything/captions.vtt",
    transcript: [
      "I'm on holiday here on the Gold Coast, and I cannot stop thinking about how fast my life is changing due to AI. So why learn anything? I think I have my answer today.",
      "Over the last couple of days, I watched quite a few videos about people using the latest GPT 6.3 models to make games. To be honest, I think quite a few are quite insane. I saw people using 20 minutes, and not many tokens, to build a game. The graphics and the animation are pretty good. It would take, I think, a year or two for a mid-size game company to build it many years ago, without AI. So I start thinking: what's the point of learning anything, right?",
      "I work in tech. I've spent years learning about all the technology. HTML, CSS. I remember how to use an exclamation mark and \"important\" to make sure your CSS rules take priority. And all of the backend stuff: Java, C#, everything, anything. Load balancing, how to tweak databases, making sure the indexes work really well, making sure it's efficient, it's fast. But does that really matter? I don't think it matters anymore, because AI can tweak it pretty well. More recently, I spent a little bit of time learning Cursor, learning prompt engineering, figuring out how to get a better result from AI, all the harnessing. But now, just a few months later, some of our tricks already feel out of date. It also reminds me of a library book, probably a year old, in the local library. It's called How to Prompt ChatGPT. Apparently somebody created a book, but I doubt any sentence in that book matters at all. Imagine people actually going to a library to read a book about how to use ChatGPT. That's crazy.",
      "And the same for other industries. For example, I've been using AI to file my tax stuff. Obviously, I still use the accountant, but instead of sending the raw data, raw receipts, to the accountant like in the past, I try to make everything ready for the accountant. And the version my accountant filed with the ATO, the Australian tax office, is essentially almost identical to what I gave her. So basically me, with very minimal tax knowledge, with AI help, can produce really good results in terms of financial documents. Very similar things for my financial planner. In recent years, I talk with AI a lot about my finances, and then I verify with him. I still pay him. I'm still his client. But when I verify the AI results with him, it's actually pretty good. So the financial planner basically told me: you are really on a good track, you are making good decisions. If I were you, I'm probably going to make the same decision.",
      "Another example is literally like an hour ago. I play Rubik's Cube. I think I still got my Rubik's Cube here. Oh, it's here, right? I really got a Rubik's Cube. So essentially, I used to go to a certain website to check all the algorithms. I try to memorise all of those algorithms to solve it. And I think: OK, I'm on holiday, and literally, while I'm playing on the beach, I use my phone and talk to AI, saying: hey, I got an idea. Can you just make me some tools so I can help myself with all of the Rubik's CFOP, a particular method, algorithms? I need your help. That's it, right? Like one sentence. And then I didn't pay any attention to it, and it basically kept running for 18 minutes. And when I got back to the hotel and took my phone, it's built an entire website. Essentially, the website it built is so good that it basically has all the functions I've seen from all the famous Rubik's Cube websites: tutorials, timers, algorithms, categorisations, 3D animation, you can drag and drop. All there. It's literally so good that 18 minutes later I have the best possible Rubik's Cube algorithm trainer in my hand. Again, this is another example. Like, why learn anything?",
      "I think a lot of people might think very similarly to me. If I want to learn anything, I'm so panicked: am I learning the right thing? What if what I learn becomes not useful anymore? Is there anyone else learning something that is really, really important, and I'm missing out? Like a fear of missing out, right? The answer is: let it be, let it go. Because nobody can predict what's going on. Nobody can literally know what is going to happen to this world with the change of AI in the future.",
      "So if you think about it, it is the first time ever in history that a human can produce intelligence by mass production. In the past, when you have to produce intelligence, at first you have to get pregnant, right? You have to have a human brain, because that's the only unit that can get intelligence. After you have a baby, you need 20 or 30 years of education. After those 20 or 30 years, it's not guaranteed that it's a decent intelligence. And let's say, for the percentage of people who can do intelligence jobs, who can do jobs that require intelligence, they need a drink, they need sleep, they need looking after themselves, they have emotional needs. So let's say they have like 8, or maybe 12, productive hours per day. That's the maximum. I'm not talking about a human being not worth raising. I'm purely talking about how to produce a unit of intelligence. But what happens now? Now it's entirely different. You have intelligence running 24/7, and however much you want, as long as there is enough power, you pretty much have it. It's not limited by time anymore. It's literally limited by the physical production of electricity. And then the scary part is: it can clone itself. Like, one model learns about something, technically it can deploy to all the models in the entire universe in the next few days, or next few hours, or next few minutes. So this is different. So we are living in a time that is so different from any time in history. And if anyone tells you they know what to learn that's going to guarantee you a good future, a good outcome, they are lying.",
      "So basically, the first point is: let go, let it be, don't worry. Don't worry about what to learn. Just find out the things you enjoy, and find the things you want to do, and just do the three things I'm about to say.",
      "So basically the first thing, as I just mentioned, is: build something that you like. Don't worry about: is that going to work? Is that going to get to the next possible employment? Literally, if you enjoy playing Rubik's Cube, you just build something that helps you practise Rubik's Cube. If you enjoy music, you build some sheet music recognition algorithm. You try it. Don't worry if nobody is reading it, because very likely nobody is going to use it. No matter how hard you build, you're probably going to become an ordinary guy on the street, just like me. So don't worry about whether it's going to be useful. Just the building itself is the point. And by building it, you're using AI, and you're slightly better than others who are not using it.",
      "The second thing is, surprise, surprise: get exercise and keep your body well. Because essentially, regardless of what changes, you still have to use this body. You still have to learn the new things with this single brain. It's a one-off offer from life. You can't get a second copy of it, right? So basically: eat well, drink well, sleep well. Keep all the hardware that you only have once. And no matter what happens in the future, even if you have to drive Uber, even if you have to completely change your career, even if you start learning about all of the things you do with your hands, the plumbing, electrician, builder, even if you have to do that, you need a strong body, you need a pretty good mindset.",
      "And thing three is about: keep your curiosity, and keep the ability to learn something. Because essentially, none of the things you already know matters. None of the things can get you a comparative advantage forever. So the important thing is: sharpen your knife, and make sure you have the ability to learn something new pretty quickly. Is that a new model? Sure, no problem. I'll learn it. Is that a new subject? No problem. I'll understand it. Is that an entirely new philosophy or methodology to build something? No problem. I'll do it. Is that a new tool, with a few hundred buttons you have to click, one step after another? No problem. I'll learn it. This type of people will have a better chance to survive. No promise, no guarantee. But still, because everything is new, whoever can learn pretty fast is going to get a significant comparative advantage. Surprisingly, the second point, which is exercise, eat well, drink well, and the third point, having the ability to learn something new, is very related. Only when you eat well, drink well, and sleep well, can you have the ability to learn something pretty fast.",
      "I know it's a long story. If you watched until here, thank you very much for listening to all of the rant. If you have some similar experience, put that in the comments, and we'll talk about it.",
    ],
    keyPoints: [
      "One sentence on the beach, eighteen minutes, a finished Rubik's Cube trainer: skills that took years are now a request.",
      "It is the first time intelligence can be mass-produced. A person takes twenty to thirty years and works eight to twelve hours a day; a model runs around the clock, is limited by electricity, and what it learns can be copied in minutes.",
      "Nobody can tell you what to learn. Do three things instead: build something you like, look after your body, keep the ability to learn fast.",
    ],
    linkedinCaption:
      "I'm on holiday on the Gold Coast, and I can't switch my head off.\n\nAn hour before I recorded this, I said one sentence to AI on the beach:\nmake me a Rubik's Cube trainer.\n\n18 minutes later there was a whole website on my phone.\nTutorials, timers, a 3D cube. All of it.\n\nSo that night, on the hotel terrace, I asked myself the question I keep hearing:\nwhy learn anything?\n\nYears of HTML, CSS and database tuning. Does it still matter?\nEven the prompt tricks I learned a few months ago already feel old.\n\nMy honest answer: nobody knows what to learn. Anyone who promises you they do is guessing.\n\nSo I stopped worrying about it. Three things instead:\n\n1. Build something you like. Even if nobody uses it.\n2. Look after your body. You only get one.\n3. Keep the ability to learn fast.\n\nNine minutes from that terrace. A holiday special.\n\nWhat are you building just for fun?\n\nhttps://haoqian.co/videos/why-learn-anything\n\n#WorkingTheory #AI #Learning\n\nMusic: Kevin MacLeod (incompetech.com)",
    linkedinTags: ["WorkingTheory", "AI", "Learning"],
    linkedinPublishedUrl:
      "https://www.linkedin.com/posts/hao-qian-9ab0b04b_workingtheory-ai-learning-ugcPost-7538078794323013632-VUxD/",
  },
  /* ------------------------------------------------------------------ */
  /* Friends Intelligence · 中文 · 小红书                                 */
  /* Captions and transcripts are Hao's spoken words (voice-first, no    */
  /* teleprompter), proofread from the CapCut caption track; punctuation */
  /* and paragraphs added for reading. Video = the CapCut export on the  */
  /* media shelf; poster = the designed frame-1 cover baked into it.     */
  /* ------------------------------------------------------------------ */
  {
    slug: "fi-sleep-daylight",
    series: "friends-intelligence",
    sequence: 1,
    title: "晚上睡不着，先改早上这一件事",
    titleEn: "Morning daylight: the sleep fix that starts at sunrise",
    status: "published",
    publishedAt: "2026-08-30",
    language: "zh-Hans",
    durationSeconds: 244,
    topic: "睡眠智慧 · Sleep Intelligence",
    hook: "起床第一时间让眼睛见到天光，大脑才开始计时。",
    summary:
      "睡不好的人，问题往往出在睁眼后的头两小时：大脑靠自然光判断“一天开始了”，看到天光才开始倒数十六小时的清醒时间。七点醒、九点才见光，大脑就要到凌晨一点才困。把昼夜节律的账算清楚，再给一个作弊技巧：模仿天光的灯。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-sleep-daylight.mp4",
    aspect: "9:16",
    poster: "/videos/fi-sleep-daylight/poster.jpg",
    captions: "/videos/fi-sleep-daylight/captions.vtt",
    transcript: [
      "今天我们跟大家分享一个睡好觉的小窍门。最近有很多朋友跟我说呀，睡眠是越来越不好——不管是工作压力大呀，还是学习太紧张啊，还是带孩子太累呀，总之就是睡得不太好，对吧？有时候晚上还醒，醒完了以后呢也睡不着，第二天比较累。我跟很多朋友都说了，这个小窍门真的很有用。",
      "这个小窍门是什么呢？你早上起来以后，眼睛尽早地接触天光。什么叫天光？就是说自然界的光，对吧。最好的办法就是说走出去，散个步走一会儿；不过你要是不想走呢，在自己的后院子里——如果要是有的话——做一些运动也好，或者是做一些什么事情也好。",
      "为什么说眼睛接触天光是一个小窍门呢？这个就是因为呀，我们的人脑它是几百万年进化的产物，它是通过自然界的信号来判断自己的昼夜节律的。我们几百万年来进化，从以前还没有进化到人的这个过程中开始，一直到现在，生物体就是有了松果体，大脑有了这套机制以后的话，都是从眼睛开始接触自然界的光线作为一天开始的信号——昼夜节律开始变成“昼”。那么人一天差不多，在“昼”的过程中达到一定的时间，比如说12到16小时，或者16到18小时——可能每个生物的情况不太一样——就要开始睡觉了。那么你这个“昼”的起点是什么，就决定了你晚上什么时候困。",
      "所以说你眼睛接触天光以后的话，就相当于是告诉你大脑：从现在开始计时，对吧。如果我们接触天光比较晚——假如说你7点醒了，然后被窝里边划手机干一些别的，你9点出去上班的时候，或者说是出门的时候眼睛看到了天光——那个就相当于是说你脑子从9点开始才计时。那假如说你一天需要睡8小时，你清醒的时间差不多是16小时，9加16等于25，那你就晚上到25点——就是你第二天的凌晨1点——你的大脑才开始变困。那你自然晚上12点还睡不着觉，对不对？",
      "那有人会问我说：我要接触天光，我根本就没有这个条件，对吧？我没有时间早上出去运动，或者是我做不到，那怎么办呢？有一个 shortcut，就是有一个作弊的技巧，就是买一种模仿自然光线的这种灯。你可以网上搜一下——我不是打广告，就是说你随便找一下有这种灯。这种灯它是什么呢？它的光线是极化的，就是全极化，就是 polarize。因为我们现在这些普通的灯的话，它是属于各种偏振光，它的光的极化的话只是一部分，它没有所有成分的光。那天光为什么好呢？是因为它所有成分的光是全的，这样的话你大脑才能真正接受到一天开始的信号。那么设计这些灯的人呢，他就会知道说，我们要尽量模仿太阳的这个情况，对吧。我有一些同事，他就是买的这种模仿天光的灯，然后呢早上刷牙的时候，打开灯对着这个灯刷牙，可能几分钟，但他的睡眠就会有改善。",
      "所以说我就把这个分享在这里。有些朋友也可以去看我的书，里面会讲得更多一些。所以说希望可以帮到大家。",
    ],
    keyPoints: [
      "眼睛见到天光的那一刻，大脑才开始给这一天计时。",
      "9 + 16 = 25：见光越晚，困意来得越晚。",
    ],
    platformCaption:
      "起床第一时间让眼睛见到天光，大脑才开始计时。\n道理和做法都在视频里，包括一个作弊技巧。\n\n#睡眠 #失眠 #睡眠质量 #昼夜节律 #健康生活 #自我提升",
    platformTags: ["睡眠", "失眠", "睡眠质量", "昼夜节律", "健康生活", "自我提升"],
  },
  {
    slug: "fi-coffee",
    series: "friends-intelligence",
    sequence: 2,
    title: "下午一杯咖啡，晚上凭什么睡不着",
    titleEn: "Caffeine, adenosine, and the eight-hour rule",
    status: "published",
    publishedAt: "2026-08-31",
    language: "zh-Hans",
    durationSeconds: 165,
    topic: "睡眠智慧 · Sleep Intelligence",
    hook: "咖啡因和困意分子腺苷长得像双胞胎，占了大脑的座位，你就“以为”自己不困。",
    summary:
      "咖啡为什么提神：咖啡因分子和腺苷长得几乎一样，抢先和大脑的受体结合，腺苷排不上号，大脑就以为自己不困。代谢一轮要八小时——想十一点睡着，下午三点就是最后一杯。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-coffee.mp4",
    aspect: "9:16",
    poster: "/videos/fi-coffee/poster.jpg",
    captions: "/videos/fi-coffee/captions.vtt",
    transcript: [
      "今天我们来接着讲一讲怎么睡个好觉。我们今天来讲一讲咖啡，或者说是含咖啡因的饮料——比如说茶呀，甚至一些巧克力和这些零食里面有咖啡因。那咖啡因到底是怎么影响我们的睡眠的？",
      "就是咖啡因的话，它这个分子——咖啡因的 molecule——它是和一个叫腺苷的一种 molecule 是很像的。这个腺苷如果你要理解的话，就是如果你要记得的话，就是三磷酸腺苷 ATP，也就是我们高中生物课中学的那种腺苷。咖啡因的分子和腺苷的分子它长得很像。",
      "我们人的头脑中有一套机制，就是说人脑不停地在监测腺苷的浓度，来决定你到底有多困：腺苷的浓度越高，你就会越困。那我们在清醒的状态下，人脑是一直在生产腺苷的，那它的浓度就会自然越来越高。那攒到一定程度——一般是到了晚上——这个值达到了顶峰以后的话，我们就会非常的困。",
      "但是我们刚才说过，咖啡因这个分子和腺苷的分子结构非常相似，所以说咖啡因的分子在人脑中达到一个浓度以后，它就顶替了腺苷，和人脑的受体结合在一起了。你就可以理解这是人脑的受体，咖啡因分子来了以后就结合，那么腺苷就没有机会再和这些受体结合，那就会造成大脑以为自己不困。这就是为什么咖啡会提神。",
      "那么具体说我们怎么样用这个知识来让自己睡个好觉呢？就是说记住咖啡的代谢时间大约是8个小时——正常人脑、普通成年人。所以就是说，如果你要是晚上打算11点睡觉，那么11减8就是3，那就是说下午3点以后，你不要再喝含有咖啡因的饮料或者是食物之类的。这样的话就会比较安全地把你体内的咖啡因代谢掉。这些咖啡因没了以后的话，这些受体会打开，那么腺苷就会有机会结合这个受体，那会让你知道：原来我困了。",
      "好吧，这就是今天的关于怎么睡觉的一个方法。",
    ],
    keyPoints: [
      "咖啡因不是给你充电，是挡住了“我困了”这个信号。",
      "11 − 8 = 3：想几点睡，往前推八小时就是最后一杯。",
    ],
    platformCaption:
      "咖啡因和困意分子腺苷长得像双胞胎，占了大脑的座位，你就“以为”自己不困。\n代谢要8小时：11点睡觉，下午3点就是最后一杯。\n\n#睡眠 #咖啡 #咖啡因 #失眠 #健康生活 #科普",
    platformTags: ["睡眠", "咖啡", "咖啡因", "失眠", "健康生活", "科普"],
  },
  {
    slug: "fi-dim-lights",
    series: "friends-intelligence",
    sequence: 3,
    title: "晚上总睡不好，睡前一小时先关大灯",
    titleEn: "Dim the lights: melatonin, blue light, and the hour before bed",
    status: "published",
    publishedAt: "2026-09-02",
    language: "zh-Hans",
    durationSeconds: 228,
    topic: "睡眠智慧 · Sleep Intelligence",
    hook: "睡前一到两小时把灯调暗，松果体才开始分泌褪黑素。",
    summary:
      "天光讲的是一天的起点，这一集讲终点：睡前一两个小时逐渐调暗房间，松果体才会分泌褪黑素——脑白金模拟的正是这个过程。眼睛对蓝光最敏感，所以暖灯优先、屏幕少看；真能做到睡前不碰手机，改善是立竿见影的。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-dim-lights.mp4",
    aspect: "9:16",
    poster: "/videos/fi-dim-lights/poster.jpg",
    captions: "/videos/fi-dim-lights/captions.vtt",
    transcript: [
      "我们再来分享一个怎样睡好觉的小窍门。我们上一次说到，早上起来以后的话，眼睛尽早地接触天光——就是这个自然光——是可以让我们睡觉更好，是因为我们的昼夜节律会进入一个比较好的节奏。那么今天的小窍门就是，在晚上睡觉之前的一两个小时，怎样做可以更加加强我们睡眠的节奏。",
      "这个小窍门其实很简单，就是在睡前的一到两个小时，逐渐把你房间的光减暗。并不是说让你一点一点减暗，就是说你十点半、十一点睡觉，那么从九点半开始，你就可以把大灯关上，开几个小灯，甚至是说把大灯调暗一些，对吧，就整体在一个比较暗的环境之下。",
      "为什么要这样做呢？是因为我们的大脑，尤其是松果体 Pineal Gland，它在工作的过程中呢，它是根据这个光线来调节它分泌激素——就是这个褪黑素 Melatonin——的含量的。它在光很强的时候的话，它的分泌是不旺盛的；在光线弱的时候的话，它就相当于是告诉大脑说：我们天黑了，要睡觉，分泌褪黑素，对吧。以前我们记得有一段时间，脑白金好像很火，它其实就是在模拟人脑这个过程——脑白金里边很重要的一个成分，就是褪黑素。所以说我们光线调暗以后呢，实际上就是给我们的松果体创造了一个条件，让它有充分的环境来分泌褪黑素，我们可以去好好地睡觉。",
      "还有一个点呢，就是说人脑——它是这个眼睛，或者说是眼睛背后一直到人脑这一套系统——它对蓝光是非常敏感的。背后的原理就是说，因为蓝光含的能量最高，对吧；如果我们高中物理还记得的话，就是说同样强度的光，红光其实比蓝光含的能量要少。所以就是说我们的眼睛对蓝光很敏感，所以就是说，你不要让你睡前的环境中有特别强的这种蓝色光源。那其实你看你的电脑的话，你也可以注意到，有时候它会说这种 Night Shift，就是夜间工作模式，对吧，实际上它就是把蓝光的成分降低，就是有助于让你更好地进入一种睡眠的状态。所以说如果晚上你要有灯的话，千万是这种暖色的灯，或者说最起码是白色的灯，不要是那种很亮的、像酒吧那种蓝色的灯，这个是对你睡眠是有好处的。",
      "当然还有最重要的：什么蓝光最多呢？屏幕的蓝光很多，对吧。就算你是用 Night Shift 的手机，电脑，这些蓝光都很多。所以说如果可能的话，睡前一到两个小时不玩手机——可能很难，少玩手机，对吧。如果你要是真能做到不玩手机，你会发现你的睡眠会有立竿见影的效果，立竿见影的改善，对吧。",
      "那今天我们就再分享一个睡前光线对人脑的作用、来改善睡眠的一个小窍门。",
    ],
    keyPoints: [
      "褪黑素不是买来吃的，是关灯关出来的。",
      "蓝光能量最高、眼睛最敏感：暖灯优先，屏幕能少看就少看。",
    ],
    platformCaption:
      "睡前一到两小时把灯调暗，松果体才开始分泌褪黑素。\n蓝光最提神：暖灯优先，屏幕能少看就少看。\n\n#睡眠 #失眠 #褪黑素 #蓝光 #睡眠质量 #健康生活",
    platformTags: ["睡眠", "失眠", "褪黑素", "蓝光", "睡眠质量", "健康生活"],
  },
  {
    slug: "fi-temperature",
    series: "friends-intelligence",
    sequence: 4,
    title: "晚上翻来覆去睡不着，先把卧室调低两度",
    titleEn: "Half a degree cooler: room temperature and the hot-shower paradox",
    status: "published",
    publishedAt: "2026-09-03",
    language: "zh-Hans",
    durationSeconds: 207,
    topic: "睡眠智慧 · Sleep Intelligence",
    hook: "睡眠时体温要比白天低 0.5°C，降不下去就翻来覆去。",
    summary:
      "身体入睡时平均体温要比白天低半度，降温和睡好觉互为因果；屋里一热，身体想降却降不下去，就辗转反侧。两招：卧室比平时低两度；睡前洗个热水澡——毛细血管扩张散热，先热后凉，反而更快进入低温状态。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-temperature.mp4",
    aspect: "9:16",
    poster: "/videos/fi-temperature/poster.jpg",
    captions: "/videos/fi-temperature/captions.vtt",
    transcript: [
      "我们接着来分享睡眠智慧。今天我们来说一说温度。这个睡好觉的一个小窍门，就是房间的温度要稍微低一点——不是说让你非常冻得难受那种温度低，而是说在你平时适应的房间的温度下，略微稍微低一点点。比如说你平时待在22度的房间比较舒服，那你睡觉的时候的话，可以适当地把房间调成20度，甚至19度都是可以的。",
      "为什么呢？是因为我们整个人体在睡眠的时候，身体的平均温度要比你白天的平均温度差不多低0.5摄氏度。也就是说，体温低0.5摄氏度和睡一个好觉，它实际上是一个互为因果的关系：就是说你身体只有能进入这种比白天低0.5摄氏度的状态，你才会睡得比较好；你睡得好的时候，你身体会进入一个很稳定、代谢比较低的一个修复的过程，那么它的温度也会降低。所以说它是一个互为因果的过程。这个也就解释了为什么我们有的时候屋里有一些热，就会所谓辗转反侧睡不着觉——就是因为我们的身体会非常努力地想进入这种比平时低0.5摄氏度的状态，但是它进入不了那种状态，所以就不好睡着。",
      "那具体怎么做，就是让自己达到这种微微凉爽的状态呢？除了可以把我们房间的温度通过空调啊，或者说一些其他的制冷设施，稍微调低一点以外的话，还有一个很简单的办法，就是说睡前洗一个热水澡。这个听着好像有点奇怪：说为什么洗一个热水澡，反而身体会降温呢？这就是因为我们洗澡的时候水比较热，会让我们整个身体的毛细血管呢——尤其是这个末梢的毛细血管，手啊脚啊这些——扩张。扩张以后的毛细血管它是一个散热的过程，就像这个暖气的散热片一样。那散热的过程的话，你洗完澡它还会继续持续，所以说就会在你洗完澡的时候很快地带走一些热量，让你的身体更快地、更容易地进入这种比平时低0.5摄氏度的状态。所以这就是为什么人们说洗个热水澡容易睡一个好觉——就是通过降温的过程。当然洗热水澡还有其他作用，比如说放松肌肉啊，比如说加速一些乳酸的分解啊，那我们就不在这个温度这块讲了。",
      "所以呢，今天就把关于体温和睡觉、房间温度和睡觉的这个关系分享给大家。",
    ],
    keyPoints: [
      "入睡的秘密：身体要先降 0.5 度。",
      "热水澡助眠，靠的是洗完以后的散热，不是热本身。",
    ],
    platformCaption:
      "睡眠时体温要比白天低0.5°C，降不下去就翻来覆去。\n两招：卧室调低两度；睡前洗个热水澡——血管扩张散热，先热后凉。\n\n#睡眠 #失眠 #睡眠质量 #热水澡 #健康生活 #科普",
    platformTags: ["睡眠", "失眠", "睡眠质量", "热水澡", "健康生活", "科普"],
  },
  {
    slug: "fi-couple-20min",
    series: "friends-intelligence",
    sequence: 6,
    title: "夫妻之间这件事，每天都应该做",
    titleEn: "Twenty undistracted minutes a day",
    status: "published",
    publishedAt: "2026-09-05",
    language: "zh-Hans",
    durationSeconds: 193,
    topic: "关系智慧 · Relationship Intelligence",
    hook: "每天 20 分钟，不看手机、不聊家务，只把注意力给对方。",
    summary:
      "夫妻每天在一起的时间很多，但吃饭、躺着刷手机、靠在沙发上看电视，并不会自动变成真正的交流。手机、工作、孩子、账单给脑子套上一层枷锁，要有意识地每天空出二十分钟打破它。脑科学的底子是一句话：越了解，越喜欢——To know is to love。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-couple-20min.mp4",
    aspect: "9:16",
    poster: "/videos/fi-couple-20min/poster.jpg",
    captions: "/videos/fi-couple-20min/captions.vtt",
    transcript: [
      "夫妻之间这件事，每天都应该做。只要你坚持做这件事，那么你们的夫妻关系会非常的好。这件事是什么呢？很简单，就是每天有20分钟不受打扰的交流的时间。",
      "夫妻之间每天都会花很多时间在一起：一起吃饭啊，躺着聊会天啊，靠在沙发上看会电视啊。但是这个时间并不是自然而然地就会转化成真正有效的交流时间。我们可以回想一下，我们上次真的和自己的爱人——太太、先生、男朋友、女朋友——在一起，不受打扰地、真正地把自己的注意力给对方的时间。所以说20分钟听着感觉不是很长，实际上是一个需要你真正值得认真去做才能做到的事情。",
      "为什么我们这20分钟这么难做到呢？是因为我们的生活有太多的打扰了，distractions：手机无限多好玩的事情，工作上的烦恼，安排孩子的事情，买菜做饭、安排假期，水电煤气账单，下周老板的期待。这些事情无时不刻地都会给我们脑子套上一层枷锁。我们真正要让夫妻之间的关系维持在一个很好的状态，就是你要有意识地去每天空出一些时间来打破这些枷锁，真正地去和你的太太、先生、男朋友、女朋友交流：问一问你最近在想什么事情，有什么事情是你比较开心的，有什么事情是你比较在意的；你也说一说你自己的事情。",
      "其实这个是有生理学、或者说是生物学上的脑科学的背景，就是我们的人脑越了解一个东西或者是一个人，我们就会越喜欢他。所以说有一句话叫做 To know is to love，就是说我知道得越多，我会越喜欢——知道和喜欢和爱，它是相关的事情，这个是有脑科学基础的。",
      "所以说每天我们给我们的伴侣安排20分钟不受打扰的时间，是真真正正地在为你们的爱情提高温度。",
    ],
    keyPoints: [
      "在一起的时间不等于交流的时间。",
      "越了解，越喜欢：知道、喜欢和爱是相关的。",
    ],
    platformCaption:
      "坚持做，夫妻关系会非常好。\n不是你想的那件事。\n是每天20分钟——不看手机、不聊家务，只把注意力给对方。\n脑科学有句话：越了解，越喜欢。\n\n#夫妻关系 #婚姻 #情感 #两性关系 #沟通 #恋爱",
    platformTags: ["夫妻关系", "婚姻", "情感", "两性关系", "沟通", "恋爱"],
  },
  {
    slug: "fi-fake-egg",
    series: "friends-intelligence",
    sequence: 7,
    title: "想让感情升温，先别再孵那颗假蛋",
    titleEn: "Stop sitting on the fake egg",
    status: "published",
    publishedAt: "2026-09-06",
    language: "zh-Hans",
    durationSeconds: 198,
    topic: "关系智慧 · Relationship Intelligence",
    hook: "鸭子放着真蛋不孵去孵网球，因为网球比蛋更像蛋——手机就是你的网球。",
    summary:
      "动物行为学家把网球放到鸭子面前，鸭子会放下自己的蛋去孵网球：自然界没有那么圆的东西，鸭子的大脑没进化到能分辨，网球成了比蛋更像蛋的超常刺激。手机里的短视频对大脑做的是同一件事——比身边任何真实关系都刺激得多。刷多了，回头看身边的人只剩无聊；把手机扔到一边，对世界的理解才靠近真实。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-fake-egg.mp4",
    aspect: "9:16",
    poster: "/videos/fi-fake-egg/poster.jpg",
    captions: "/videos/fi-fake-egg/captions.vtt",
    transcript: [
      "提升亲密关系，你就不能再去孵那颗假的蛋。什么意思呢？就是说提升亲密关系的话，你就不能让比亲密关系还要更亲密、更有意思的内容来刺激你的脑子。这些内容从哪来的呢？就是手机。什么叫那颗假的蛋？",
      "一些动物行为学家、还有心理学家曾经做过一个实验：他们给鸭子面前放一些网球。为什么要放网球呢？鸭子本来看到它的蛋，是要去孵的，对吧，动物的天性。但是鸭子怎么判断什么东西要去孵呢？它实际上是根据这个蛋的形状——自然界中圆的东西不是很多，它看到这个形状比较圆，所以它会去孵。但是这些动物行为学家多损呢，他拿了一些网球放到鸭子的面前，这个鸭子就去孵这个网球。",
      "所以说什么意思？就是说在鸭子的眼中，网球比蛋还要更像蛋。为什么呢？是因为自然界中没有像网球这种这么圆的东西，鸭子没有见过，鸭子的大脑没有进化到这个地步。所以说它看到这个圆的东西以后，看到网球：哇，这个太刺激了，我要孵它我要孵它。",
      "那这个和亲密关系有什么关系呢？就是说手机里的这些短视频啊、故事啊之类的，给我们大脑的刺激，要比我们正常生活中普通的关系能带给我们的刺激要强得多。你打开一个视频一刷：哇，那大美女太漂亮了，那身材太好了，那帅哥简直太帅了。那你现实生活中有几个能见到？你永远见不到。那些人太有意思了，说的东西都是你一辈子听不到的笑话，都是各种智慧、各种有意思的故事。你经常刷手机，手机不离手，你再看你身边的人：怎么这么无聊，穷酸哀愁，谈吐又不好，说话也没有意思——就会让你的亲密关系降温。",
      "所以说能把手机扔到一边，也和我们上次说的每天有20分钟专注的谈话一样重要。另一层关系就是，把手机扔到一边，就会让你对这个世界的这种理解更靠近真实一点。你一直拿着手机，你对世界的理解就像是在去找网球一样。世界上没有那么圆的东西，世界上没有那么亲密的亲密关系，能给你提供像手机一样那么多的刺激。",
    ],
    keyPoints: [
      "超常刺激：网球比蛋更像蛋，手机比真实关系更刺激。",
      "刷得越多，身边的人看起来越无聊——不是他们变了，是你的参照系变了。",
    ],
    platformCaption:
      "鸭子面前放一个网球，它会放着自己的蛋不孵，去孵网球。\n因为网球比蛋「更像蛋」——这叫超常刺激。\n手机里的短视频，就是你的网球：比身边的人刺激得多。\n刷多了，你看身边的人就只剩无聊。把手机扔一边，才看得见真的人。\n\n#亲密关系 #夫妻关系 #手机依赖 #心理学 #两性关系 #情感",
    platformTags: ["亲密关系", "夫妻关系", "手机依赖", "心理学", "两性关系", "情感"],
  },
  {
    slug: "fi-consistency",
    series: "friends-intelligence",
    sequence: 8,
    title: "相处像在读天气？亲密关系最缺这个",
    titleEn: "Consistency: the missing dimension",
    status: "published",
    publishedAt: "2026-09-10",
    language: "zh-Hans",
    durationSeconds: 204,
    topic: "关系智慧 · Relationship Intelligence",
    hook: "有的人相处起来像读天气，今天晴明天雨——这种关系最累，因为大脑天生要确定性。",
    summary:
      "亲密关系里一个被忽略的维度：一致性。大脑喜欢确定性，喜欢知道明天的天气、股市、工作压力会怎样，对最重要的亲密关系也一样。情绪可预测的人——忙的时候低落一点、闲的时候好一点——给关系的是安全感；每天回家先“闻空气”猜对方今天怎么样，是持续的不确定。社会节奏越快，外面提供的确定性越少，身边这个人的稳定就越珍贵：越一致，越稳定，越可贵。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-consistency.mp4",
    aspect: "9:16",
    poster: "/videos/fi-consistency/poster.jpg",
    captions: "/videos/fi-consistency/captions.vtt",
    transcript: [
      "你有没有想过，在亲密关系中，为什么和有的人相处就像在读天气一样：有的时候天晴，有的时候下雨，你不知道会发生什么事情，然后这种关系就会让你感觉非常的累。其实这个就涉及到亲密关系中非常重要的一个维度，叫做 Consistency，也就是一致性。",
      "因为我们人脑天然喜欢确定性。我们喜欢知道明天的天气是什么样，我们喜欢知道明天的股市是什么样，我们喜欢知道明天的工作中遇到的压力是什么样。同样的，对于我们人生中非常重要的亲密关系而言，我们也喜欢这种确定性。",
      "那么这种确定性体现在什么地方呢？就是在亲密关系中非常有一致性、非常有稳定性的人，他会大约让别人知道在什么状态下他的情绪是什么样子。比如说你一下班回家，看到你的先生、你的太太、你的男朋友、女朋友，他每天的状态比较相像。如果他要是有一个非常紧张的工作节奏，或者说是带孩子很累的话，那他大约情绪可能会比平时稍微低落一些，这个是可以预测的；如果他最近不是很忙，那么他的情绪会比平时好一些，这也是可以预测的。这就是一种很强的一致性，所以就会对亲密关系的提升非常有好处。",
      "那么相反的，如果每天你回家以后，对于你的另一半你都要猜——打开门的一瞬间先闻一下空气：这个人今天怎么样，还好，那今天晚上可能不错；这个人好像今天压力有点大，那今天晚上可能难受。那么你每天在回家之前，都要进入一种不太确定的状态，这种状态对亲密关系来说就是不好的。",
      "那么一致性在我们这个社会发展的过程中会变得越来越重要。为什么呢？就是因为社会节奏越来越快，它对于我们的一致性的要求就越来越强；社会除了亲密关系中，其他方面给我们带来的一致性越来越少，那么就凸显了亲密关系中一致性、稳定性越来越重要。具体来说，比如说十年前，我们的节奏没有这么快，我们没有这么多即时的送外卖、即时的新闻、社交媒体，工作每天的变化没有那么多，所以我们工作中、社会生活中的一致性相对来说比现在要强，那么亲密关系的一致性对我们来说的重要性就没有那么强。现在我们的生活压力非常大、节奏非常快，社会对我们提供的一致性降低了，那就凸显了我们现在亲密关系中一致性的重要性。",
      "用一句话来说，就是现在的亲密关系中，越一致、越稳定，那么这段亲密关系在我们这种高压力、高节奏的社会中，就会显得越来越重要，显得弥足可贵。",
    ],
    keyPoints: [
      "情绪可预测，是亲密关系里的安全感。",
      "外面的世界越不确定，身边这个人的稳定越珍贵。",
    ],
    platformCaption:
      "有的人，相处起来像读天气：今天晴，明天雨，你永远不知道会怎样。\n这种关系最累。因为大脑天生要确定性。\n亲密关系里最被忽略的一个维度：一致性。\n社会节奏越快，外面给你的确定性越少，身边这个人的稳定就越珍贵。\n越一致，越稳定，越可贵。\n\n#亲密关系 #夫妻关系 #情绪稳定 #安全感 #心理学 #两性关系",
    platformTags: ["亲密关系", "夫妻关系", "情绪稳定", "安全感", "心理学", "两性关系"],
  },
  {
    slug: "fi-touch",
    series: "friends-intelligence",
    sequence: 9,
    title: "想让感情升温？多碰一碰对方，这是有生理原因的",
    titleEn: "Touch more: the oxytocin case",
    status: "published",
    publishedAt: "2026-09-12",
    language: "zh-Hans",
    durationSeconds: 104,
    topic: "关系智慧 · Relationship Intelligence",
    hook: "牵一牵手、搭一搭肩、碰一下脸——皮肤接触时身体分泌催产素，从生理层面给关系升温。",
    summary:
      "亲密关系想升温，得多碰一碰对方——真正物理上的触碰。皮肤接触时身体会分泌催产素 Oxytocin，男女都一样。这个中文译名让人以为它只和生育有关，实际上它影响生活的方方面面：接触我们喜欢的人时大脑释放催产素，结果是对这个人感觉更有连接、更喜欢、更亲密、更平静。所以触碰爱的人不只是表达爱，也是从生理层面提高关系的温度：有时间拉一拉手、搭一搭肩、看电视时往一起靠一靠。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-touch.mp4",
    aspect: "9:16",
    poster: "/videos/fi-touch/poster.jpg",
    captions: "/videos/fi-touch/captions.vtt",
    transcript: [
      "亲密关系想升温，你还是得多碰一碰对方。我们说的碰一碰，就是真正物理上的触碰：比如说牵一牵手呀，搂一搂肩呀、搭一搭肩呀，甚至碰一下脸什么的。这是有生理原因的。",
      "我们在皮肤接触的时候，身体会分泌催产素，也就是 Oxytocin，不管男生女生。Oxytocin 这个词的翻译，中文叫催产素，好像给人一种这是只和生育相关的一种激素——实际上并不是这样。生育这个过程需要催产素，但是催产素除了在生育过程中发挥作用会有变化以外，在我们生活的方方面面都会影响我们的身体机能。",
      "其中一个最重要的变化，就是我们在接触我们喜欢的人的时候，大脑会释放催产素。那催产素释放带来的结果，就是让我们对于我们接触的人感觉有更好的连接，感觉会更喜欢这个人，会更亲密、会更平静，所以就会对我们的关系造成正面的影响。",
      "所以我们触碰我们爱的人，不光是一种表达爱的方式，实际上也是从生理层面提高了我们关系的温度。所以说有时间的话拉一拉手，搭一搭肩，或者是不经意地触碰一下，看电视的时候往一起靠一靠——这些都会让你的亲密关系有一些不一样的变化。",
    ],
    keyPoints: [
      "皮肤接触分泌催产素：更有连接、更喜欢、更平静。",
      "触碰不只是表达爱，它在生理上给关系升温。",
    ],
    platformCaption:
      "亲密关系想升温，别只靠说，得多碰一碰对方。\n牵一牵手、搭一搭肩、看电视往一起靠一靠。\n皮肤接触时身体会分泌催产素：更有连接感、更喜欢这个人、更平静。\n它不只是生育激素，男女都一样。\n触碰，是从生理层面给关系升温。\n\n#亲密关系 #夫妻关系 #催产素 #两性关系 #心理学 #情感",
    platformTags: ["亲密关系", "夫妻关系", "催产素", "两性关系", "心理学", "情感"],
  },
  {
    slug: "fi-contra",
    series: "friends-intelligence",
    sequence: 10,
    title: "想让感情变好,多玩魂斗罗,少玩97拳皇",
    titleEn: "Play Contra, not Street Fighter",
    status: "published",
    publishedAt: "2026-09-14",
    language: "zh-Hans",
    durationSeconds: 89,
    topic: "关系智慧 · Relationship Intelligence",
    hook: "魂斗罗是两个人一起面对外面的枪林弹雨,97拳皇是两个人把对方当成问题互殴。",
    summary:
      "同一件家务,两种打法。「你为什么最近总是不刷碗」是把对方当成要解决的问题——这是拳皇。「最近家务比较多我比较累,我们怎么分担一下」是两个人一起面对同一件事——这是魂斗罗。经营亲密关系的能力,是把问题放在你们外面,而不是放在你们之间,哪怕这个问题本身就是你们俩的事。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-contra.mp4",
    aspect: "9:16",
    poster: "/videos/fi-contra/poster.jpg",
    captions: "/videos/fi-contra/captions.vtt",
    transcript: [
      "提升亲密关系,你要和你爱的人一起多玩魂斗罗,而不是玩97拳皇。因为魂斗罗是两个人一起面对外面的枪林弹雨,97拳皇是两个人把对方当成问题来互殴。",
      "当然这是一种比喻的说法。就是说我们在经营亲密关系的时候,要有能力两个人站在一起去解决外部的问题,哪怕这个问题本身好像是跟你们两个人相关;而不是有一种把对方看作问题、互相解决对方这种概念。",
      "举个最简单的例子。比如说你最近比较累,家务很多,你希望对方多承担一点。如果你要是说「先生/妻子/老公/老婆,你为什么最近总是不刷碗」,那这就是你把对方当作的问题——你想解决掉他,你想解决他不刷碗这件事情,这就是你们在玩97拳皇互殴。",
      "如果你要是说「亲爱的,最近家务比较多我比较累,我们怎么能把家务分担一下,你能不能帮我多刷一些碗」,那这就是你们两个在一起来解决家务比较多的问题,就是你们在打魂斗罗。",
      "你最近有没有类似的经历?你是在解决对方,还是在解决问题?",
    ],
    keyPoints: [
      "把问题放在你们外面,不要放在你们之间。",
      "同一件事,「你为什么不…」和「我们怎么…」是两种打法。",
    ],
    platformCaption:
      "魂斗罗是两个人一起面对外面的枪林弹雨。\n97拳皇是两个人把对方当成问题,互殴。\n亲密关系也一样。\n「你为什么总是不刷碗」——这是拳皇。\n「最近家务多我有点累,我们怎么分担一下」——这是魂斗罗。\n同一件事,两种打法。\n\n#亲密关系 #夫妻关系 #沟通 #情感 #两性关系 #吵架",
    platformTags: ["亲密关系", "夫妻关系", "沟通", "情感", "两性关系", "吵架"],
  },
  {
    slug: "fi-eye-contact",
    series: "friends-intelligence",
    sequence: 11,
    title: "和爱人说话的时候,你会看着他的眼睛吗",
    titleEn: "Do you look them in the eye?",
    status: "published",
    publishedAt: "2026-09-19",
    language: "zh-Hans",
    durationSeconds: 82,
    topic: "关系智慧 · Relationship Intelligence",
    hook: "一张你觉得有吸引力的脸看着你时,大脑里跟奖赏有关的区域反应会很强——翻译过来就是「我想继续」。",
    summary:
      "眼神不是修辞,它真的参与感情的建立。脑成像研究发现,当一张我们觉得有吸引力的脸看着我们,大脑里跟奖赏有关的区域反应会很强;心理学实验也发现,两个人相互注视之后,会报告更多的好感和亲近感。可很多夫妻在一起久了,吃饭看手机、聊天看手机,每天都在一起,却很少把完整的注意力给对方。今天就能试:他说话的时候放下手机,看着他的眼睛听他说完,不用一直盯着——你想传达的只有一句话,我在听,而且我真的感兴趣。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-eye-contact.mp4",
    aspect: "9:16",
    poster: "/videos/fi-eye-contact/poster.jpg",
    captions: "/videos/fi-eye-contact/captions.vtt",
    transcript: [
      "你和你爱的人一起聊天,你会看着他的眼睛吗?假如关系升温,可以试试这么做。这件事还真有一点生理学的依据。",
      "脑成像研究发现,当一张我们觉得有吸引力的脸看着我们的时候,我们大脑里跟奖赏有关的区域反应会很强。奖赏这个词听起来好像有点抽象,你就可以理解为:这个互动对我有吸引力,我愿意继续。你觉得一个人好看,和这个人也在看着你,这个感觉是不一样的。",
      "还有心理学的实验也发现,两个人相互注视眼睛之后,会报告更多的好感和亲近感。所以我们经常说眉目传情,眼神确实可以参与感情的建立。",
      "我们很多夫妻在一起久了吧,很容易变成吃饭看手机、聊天看手机,每天都在一起,却很少把完整的注意力给对方。",
      "其实今天就可以试试:对方跟你说话的时候,你放下手机,看着他的眼睛,听他把话说完,自然一点,也不用一直盯着。其实你想传达的就是一句话——我在听,而且我对你说的是真正的感兴趣。",
    ],
    keyPoints: [
      "被喜欢的人注视时,大脑的奖赏区会亮起来。",
      "相互注视之后,好感和亲近感都会上升。",
    ],
    platformCaption:
      "和你爱的人说话的时候,你会看着他的眼睛吗?\n脑成像研究发现:一张你觉得有吸引力的脸看着你时,大脑里跟奖赏有关的区域反应会很强。\n翻译过来就是四个字——我想继续。\n心理学实验也发现,两个人相互注视之后,好感和亲近感都会上升。\n所以才有「眉目传情」。\n今天就能试:他说话的时候,放下手机,看着他的眼睛,听他说完。\n不用一直盯着。你想传达的只有一句话:我在听,而且我真的感兴趣。\n\n#亲密关系 #夫妻关系 #沟通 #眼神 #情感 #两性关系",
    platformTags: ["亲密关系", "夫妻关系", "沟通", "眼神", "情感", "两性关系"],
  },
  {
    slug: "fi-three-stories",
    series: "friends-intelligence",
    sequence: 12,
    title: "一个北京医生、一个美国医生、一个西班牙人,说了同一套话",
    titleEn: "Three strangers, one list",
    status: "published",
    publishedAt: "2026-09-21",
    language: "zh-Hans",
    durationSeconds: 555,
    topic: "特别版 · 七种智慧 · The whole book in three strangers",
    hook: "三个从没见过面的人,在不同的年代、用不同的语言,总结出了同一张清单。",
    summary:
      "特别版,九分钟,一镜到底。夏萌(北京安贞医院,神经内科医生转营养科主任)说自己一直在悬崖底下救人,救的速度赶不上掉的速度,于是去了悬崖上面。Dr. Goobie(MIT 毕业的神经外科医生,公开使用的化名)做了九年手术后辞职:他觉得自己一直在补墙,屋子却还在漏水,真正长期好转的病人靠的是手术之外的事。Héctor García(《Ikigai》作者之一)在冲绳大宜味村看了一百多位百岁老人。三个人总结的是同一张清单:好好吃、睡够八小时、管住压力、常见朋友、天天动、好好喝水——不是做到一件,是都做到。片中两处口误已在字幕和文字稿中更正。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-three-stories.mp4",
    aspect: "9:16",
    poster: "/videos/fi-three-stories/poster.jpg",
    captions: "/videos/fi-three-stories/captions.vtt",
    transcript: [
      "今天给大家讲个故事吧,就是三个完全不同的人,一个西班牙人,一个中国人,还有一个美籍华人,他们三个完全不同的背景,生活在不同的时代,最后用不同的语言,说出了同一套话,然后这一套话会直接指向,让我们怎么生活得快乐,我刚才看了一个视频,实在是有感而发,就跟大家分享一下。",
      "这第一个人呢是一个北京人,叫夏萌,大家如果要是在网上看过,凉子访谈录这个频道的话,可能还有印象,非常慈祥的一位中年阿姨,或者说是一个非常非常,让人尊敬的这样的一个人,她以前是北京安贞医院的一个,神经外科医生〔更正:夏萌是神经内科医生,后任营养科主任〕,医术非常好,应该是做了很多很多手术,但是她后来呢,就转向去做营养学了,那这个是一个奇怪的转变,就是神经外科的话,一般来说在医学界,可能让大家觉得更有挑战,或者说是更厉害一些,营养学相对来说的话,可能是 soft 一点,就是不是那么的前沿,但是她在凉子访谈录的时候就说,她在安贞医院,做这个神经外科医生的时候,她的感觉就是说,看着她的病人,就从悬崖上,噗噗噗地往下掉,然后她在悬崖下面,就疯狂地救这些人,但是赶不上这些人往下掉的速率,那这些人为什么往下掉,就是因为他们不好好吃饭,工作压力大,不好好喝水,不注意睡眠不注意锻炼,就是到了神经外科或者是神经内科,就是当时夏萌主任,在安贞医院的时候的话,都是已经从悬崖上跳下来的人,他们的生活已经一团糟,他们的身体已经一团糟,我们要用非常强力的药物,技术去救他们,late,晚了,所以夏萌医生就说,我不要干这个事情,没意义,我不要再做手术,我要去悬崖上面救人,所以说她就去做了营养学,这是第一个故事。",
      "第二个故事,几乎完全一样的版本,我刚刚花了40分钟时间,把这个视频整个看完了,是在美国 MIT 毕业的,一个 neurosurgeon,就是所有医生里面,最最困难的,我的理解,就是最困难的这种医生,他做的事情就是,在医学院毕业,先是 4 年加 5 年〔更正:4 年医学院 + 6 年住院医〕,然后又做了 9 年的 neurosurgeon,做过无数的手术,他还做过这种,就是说尝试用人脑和机器连接,让人脑控制义肢,这种非常前沿的技术,然后又做了很多这种,spine 脊椎,包括我们背部的 neck,就是脖子这块的手术,他做了 9 年手术以后的话,他也 quit the job,他就是:我觉得这个事情不对,所以说 I'm not happy,I quit my job,为什么他要 quit the job,和夏萌医生的原因几乎一样,就是说我觉得我是在 fix,屋子里的墙,墙上都是水迹,漏水了,所以说我去把墙拆掉修好,但是屋子还是在漏水,我没有办法修复,那这个美国的医生,神经外科医生,我们就叫 Goobie 医生,在 YouTube 上可以搜索到,他就是说他观察他这些病人,真正被治愈的、真正好的人,并不是手术是主要的力量,因为手术可以 get,temporary relief,就是说可以短暂的时间,让他会有一些好转,把他的 vertebral disc,就是脊柱的某一个脊椎骨 fix 掉,打上钛合金的钢钉,或者各种修复,但是真正长期 heal 的人,都是 eat well, drink well,eat plant-based food,不是说素食,而是说 many vegetables and plants,sleep well,sleep eight hours a day,就是每天要睡够八小时,manage stress really well,就是 decide how much stress,I want to take,and throw this other stress,back to the universe,have a very good support,of social network,就是会有非常好的这种社会连接,会有一帮亲人、孩子,和他们可以聊,可以接触,然后 exercise,就是 go outside to nature,and exercise,Goobie 这个医生,他描述的这一套就是说,凡是做到这些的病人,最终他们都在 healing,没有做到这些的病人,很多都是 repeatedly,coming back, getting worse。",
      "那第三个呢就是说,大家在机场可能都看到过一本书,是叫 Ikigai,就是 I-K-I-G-A-I,这是一个日语,就是一种日本的生活方式,这个书的作者呢是一个西班牙人,他应该是,欧洲核子研究中心(CERN)的,这样的一个雇员,他好像在推特也工作过,应该是 40 多岁吧,我记得是 81 年还是几几年出生,他在日本生活了很多年,可能是十多年,他的兴趣就是说,去观察那些日本的长寿老人,长寿之乡,就是那些人有什么共同特征,他总结出来的一套,惊人地和我们刚才说的,那两位医生总结出来的一样,就是 large group of,support people,每天都有一些人,可以一起开心,一起运动,一起分享生活中的事情,eat plant-based food,majority,不是说素食,而是说吃大量的蔬菜和水果,然后 exercise,exercise 是 lifelong exercise,是一种习惯,就是 stretch, getting moved,然后 very low stress,就是没有任何一个人是,ongoing, lifelong,stressful 的一种状态,然后再加上 sleep well,drink really good water,drink plenty of water。",
      "我们把这三个事情放到一起讲,这个西班牙人,Héctor,还有夏萌医生,还有 Goobie,这个 neurosurgeon,他们肯定是谁也不认识谁的,但是他们都是非常非常聪明的人,他们见到的事情,让他们总结出了这一套 pattern,就是说如果你想开心,你想……,咱们不说成功,成功是一个不好定义的事情,你就说你想 happy,你想快乐,那么这几件事你是终究要做的,几乎是可以和 happiness 划等号,有很多人,做了某一件事情,比如说我 exercise 很厉害,我可以跑马拉松,不是说跑马拉松不好,就是说我可以跑马拉松,我可以卧推 150 公斤,我可以深蹲 220 公斤,对吧,但是你真正快乐的,是要把这几方面都做到,每天睡够 8 个小时,一年有 360 天睡够 8 个小时,manage 你的 stress,如果你要是非常非常,stressful 的 job 的话,do something,think about it,然后 your good friends,see your friends,你的 friends 是你的,very valuable 的,不能叫 very valuable,network,very very,meaningful part of your life,如果要是说,「他是我的 friend,没问题,我六个月不见他没关系」,doesn't work,friendship doesn't work that way,然后 eat well,就是 eat mostly plant-based,a lot of fish, good oil,less sugar,less processed food,然后好好喝水,对吧,一天按你的体重两升、三升,这些事情都做到以后的话,almost guaranteed,you feel different,有空的话也可以看看我的书,也是从这几个方面讲的,希望有缘看到这条视频的人,可以去搜一下我说的这三个故事,也可以看一看我的书。",
    ],
    keyPoints: [
      "去悬崖上面救人:在掉下去之前,而不是之后。",
      "同一张清单:吃、睡、压力、人、动、水——不是做到一件,是都做到。",
      "三个互不相识的人得出同一个答案,这本身就是证据。",
    ],
    platformCaption:
      "今天看了几个视频,实在有感而发,讲长一点。\n夏萌,北京安贞医院的医生:她说自己一直在悬崖底下救人,救的速度赶不上掉的速度,于是她去了悬崖上面,做营养。\nDr. Goobie,MIT 毕业的神经外科医生:做了九年手术后辞职。他说自己一直在补墙,可屋子还在漏水。\nHéctor García,写《Ikigai》的西班牙人:在冲绳的长寿村看了一百多位老人。\n三个人从没见过面,总结出来的是同一张清单:\n好好吃(多蔬果少加工)、睡够八小时、管住压力、常见朋友、天天动、好好喝水。\n不是做到一件,是都做到。\n看完出门走一走就行。\n\n#健康 #生活方式 #睡眠 #运动 #ikigai #长寿 #自我提升",
    platformTags: ["健康", "生活方式", "睡眠", "运动", "ikigai", "长寿", "自我提升"],
  },
  /* At the Piano. The shelf copy is the posted upload file itself (crf 24,
   * AAC 192k), not a publish-video.sh re-encode — music never takes a second
   * lossy pass through the speech-tuned 128k preset. */
  {
    slug: "piano-passacaglia",
    series: "piano",
    sequence: 1,
    title: "Passacaglia",
    status: "published",
    publishedAt: "2026-09-21",
    language: "en",
    durationSeconds: 76,
    topic: "Handel – Halvorsen",
    hook: "Filmed as seriously as I could manage — until my daughter found the lens.",
    summary:
      "The last section of the Handel–Halvorsen Passacaglia, played on the upright at home in one unbroken take: the sound is never edited, and the four camera angles are all cut from a single phone frame. It opens with the take that did not go to plan — my daughter got to the lens first — and then starts again, played straight to the final chord.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/piano-passacaglia.mp4",
    aspect: "9:16",
    poster: "/videos/piano-passacaglia/poster.jpg",
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7507694107390193664/",
  },
  {
    slug: "fi-supermarket",
    series: "friends-intelligence",
    sequence: 13,
    title: "超市怎么让你多买?三招破解,为健康",
    titleEn: "Three moves to beat the supermarket",
    status: "published",
    publishedAt: "2026-09-21",
    language: "zh-Hans",
    durationSeconds: 223,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "鸡蛋牛奶面包故意放在超市最远的角落——就是要你把整个超市逛一遍。",
    summary:
      "吃得好,从购物车开始。超市的货架摆放每一步都在让你多买不需要的东西,三招破解:进去之前先分三类(一定要买、可买可不买、一定不买);熟悉地形,必需品被故意分散在最远的角落,知道在哪就直走直拿、尽量不往两边看;结账排队时意志力最弱,收银台旁是全场利润最高的货架,提醒自己一句「我累了,小心顺手拿」。买的东西变了,身体就变了。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-supermarket.mp4",
    aspect: "9:16",
    poster: "/videos/fi-supermarket/poster.jpg",
    captions: "/videos/fi-supermarket/captions.vtt",
    transcript: [
      "今天我们来分享三个绝招,让你成为超市达人,这个成为超市达人的绝招不是让你省钱,而是让你更健康,整个人都比较顺气。",
      "第一个绝招是什么呢,是你去超市之前一定要心里有一个计划,有计划就是说你想买什么,你什么东西是一定要买的,什么东西是可买可不买的,什么东西大约是一定不要买的,因为我们在去超市之前的话,心里没有一个计划,进入超市以后很容易就进入他们的陷阱,超市的货架摆放是非常讲究的,它会让你不自觉的就会买很多不需要的东西,大筐的打折,大桶的冰激凌,大桶的薯片,如果你要没有计划的话,你在超市里走来走去的很容易就会拿几个不需要的东西,最后变成了肚子上的脂肪。",
      "第二件事也跟有计划相关,就是你先要熟悉一下超市里的地形,为什么要熟悉地形呢,就是因为超市,它非常非常的聪明,它会把生活的必需品,比如说鸡蛋啊牛奶啊面包啊,这些事情分散在超市最远的,最最不好找到的角落,它这么做的原因就是,一个人去超市,很可能要买鸡蛋,就算你不知道鸡蛋在哪里,你要一定要找到它,因为这可能是生活的必需品,牛奶也一样面包也一样,那么它把这些东西分散在超市最靠里边的一个角落,就在强迫你一个不熟悉超市地形的人走来走去走来走去,不知不觉地就把整个超市逛了一个遍,那么超市里边那些,各种打折的东西尤其是糖啊,零食啊这些,你就会不自觉的买很多,所以说第二个,技巧就是熟悉超市的地形,如果我需要买鸡蛋,直接就往鸡蛋那边走,尽量不往两边看,这样的话可以减少你,买奇奇怪怪东西的概率。",
      "第三个小技巧就是在最后结账的时候,最后结账的时候,货架上的那些东西,是整个超市,利润最丰厚的地方,也是攻击你意志力最薄弱的地方的商品,巧克力啊、零食啊、nut bar 啊,甚至有一些,各种各样奇怪的杂志啊,随手拿一本,对吧,当然也会有一些有用的东西,比如电池啊什么的,这个是可以拿一些,但是你在排队的时候,你要在最后走的时候,你要提醒自己说,我现在可能已经很烦了,我的意志力变得薄弱了,而且我在 checkout,准备结账的时候的话,有可能会拿一些,我不是很需要的东西,所以说这时候你需要更多的 self-awareness,就是你需要更加的,知道自己有可能会拿一些奇奇怪怪的不太需要的东西。",
      "所以说这三件事去超市前,想一想自己要什么,进到超市里头按着地形走,直接去拿,出超市的时候不要拿奇奇怪怪的东西,那么你整体的,健康状况就有可能因为你买东西的不同而得到改变。",
    ],
    keyPoints: [
      "进超市前先分三类:一定要买、可买可不买、一定不买。",
      "必需品在最远的角落;熟悉地形,直走直拿。",
      "排队结账时意志力最弱——知道这一点,就少拿一样。",
    ],
    platformCaption:
      "超市的货架摆放非常讲究,每一步都在让你多买不需要的东西。\n三招:\n① 进去之前先分三类:一定要买、可买可不买、一定不买。\n② 熟悉地形。鸡蛋牛奶面包故意放在最远的角落,就是让你把整个超市逛一遍。知道在哪,直走直拿,尽量不往两边看。\n③ 结账排队时意志力最弱,收银台旁边是全场利润最高的货架。提醒自己一句:我累了,小心顺手拿。\n买的东西变了,身体就变了。\n\n#健康饮食 #超市 #减脂 #自律 #消费心理 #生活方式",
    platformTags: ["健康饮食", "超市", "减脂", "自律", "消费心理", "生活方式"],
  },
  {
    slug: "fi-six-countries",
    series: "friends-intelligence",
    sequence: 14,
    title: "脂肪被冤了五十年,就因为这六个点",
    titleEn: "Six points that framed fat",
    status: "published",
    publishedAt: "2026-09-24",
    language: "zh-Hans",
    durationSeconds: 409,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "1953 年一张只画了六个国家的图,把脂肪钉在了心脏病元凶的位置上——而当时能拿到的数据有 22 个国家。",
    summary:
      "一段真实的营养学史。Ancel Keys 1953 年发表六国图:脂肪吃得越多,心脏病越多,一条完美的线。1957 年两位统计学家把当时能拿到的 22 个国家全放上去,关系弱得多——他只挑了正好排成一条线的六个。2016 年 JAMA Internal Medicine 公开的行业文件又补了一刀:糖业研究基金会付钱给哈佛学者,1967 年在《新英格兰医学杂志》发综述,淡化糖、把矛头指向脂肪。半个世纪,脂肪背了锅。落到自己的生活:看配料表,糖有上百个名字;能吃新鲜的,就别吃加工的。片中几处口误已在字幕与文字稿中更正。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-six-countries.mp4",
    aspect: "9:16",
    poster: "/videos/fi-six-countries/poster.jpg",
    captions: "/videos/fi-six-countries/captions.vtt",
    transcript: [
      "今天我们再跟大家分享一个历史上真实发生过的故事,这个故事可能和你餐桌上的几乎每一个食品都相关,甚至和你家里买的每一个带包装的食品的成分都相关,这就是在历史上195 几年的时候应该是55年的时候〔更正:1953 年〕,美国兴起了一个研究心脏病发病原因的一波浪潮,就是很多很多的科学机构还有研究机构都在找到底人们为什么会得心脏病冠心病一类的疾病。",
      "这里边呢就有一个人,他叫 Ancel Keys,这个人的名字可以记住真的不是什么好人,他就做了一项非常臭名昭著的六国研究,他这项研究是怎么做的呢,就是他发布了一份报告,把这六个国家平均成年人摄入脂肪含量和得心脏病冠心病的这个概率的关系,做了一个曲线,得出的这六个国家的曲线非常漂亮,就是说摄入脂肪越少的国家,他得冠心病和心脏病的几率就非常的低,比如说日本就在最下面,然后稍微高一点的话,比如说威尔士,新西兰〔更正:六国中没有新西兰〕澳大利亚就会稍微高一点,脂肪摄入多,心脏病的概率增加,然后最高的就是美国,脂肪摄入非常高,心脏病的概率也非常高,几乎这六个国家是一条完美的曲线,这个事情发表了以后正好赶上了1955年应该是美国的艾森豪威尔去世,心脏病去世〔更正:1955 年心脏病发作,并未去世;1969 年逝世〕,所以说当时在国内也掀起了轩然大波,就促进了当时公众对心脏病发病原因的一波关注,那他这个报告几乎就马上变成了一个官方认可的报告,从此以后脂肪就被打上了,会造成心脏病的一个,脂肪是心脏病元凶这样一个标签,但是过了一段时间以后呢。",
      "人们就开始研究说,他当时这个报告很有问题,为什么呢,因为这条六个国家的这个曲线实在是太完美了,就是统计学上都很难出现像这种直线一样的这种统计曲线,那么人们就把它当时做的原始的这些数据比较拿出来看了一下,发现他当时做的比较的话有22个国家,这22个国家的话,这个曲线基本上是一个随机分布的散点图,发现他们有的国家脂肪含量,脂肪这个摄入量非常高,但是他的心脏病的概率并不高,有的国家脂肪摄入量非常低,但是他得心脏病的概率也很低,所以说就是基本上是一个散点图,那么这六个国家是怎么回事呢,就是这个 Ancel Keys 这个人,他自己选了这个一堆图中的六个几乎成直线的一个点,就是把这六个国家从这22个图中拿出来,然后说这就是这条曲线,然后发表的结果,可以说非常恶心对吧,就是经典的用事实说谎,用真实的数据来说谎,所以说后面还有很多制糖业的这些公司的推波助澜,应该是在2016年前后的话。",
      "通过对历史文档的调查,人们发现当时美国的制糖业实际上是大约赞助了6500万美元〔更正:6,500 美元,约合今天 5 万美元;付给三位哈佛学者〕,在当时195 几年、196 几年的时候,这是一个巨大的数字,赞助了哈佛还有很多当时的高校,去研究什么东西导致了心脏病,那研究出来的结果没有意外,大部分都不是糖对吧,但是现在这么多年以后过去,人们逐渐开始意识到游离糖。",
      "或者就是糖本身实际上是对我们身体的损害,要远大于脂肪,比如说现在我们有很多个共识,就是说胆固醇过去三五十年,我们一直说它是非常不好的东西,对吧,鸡蛋一天要吃一个不能多吃,动物脂肪我们不能超过多少克,但是现在最新研究的表明,你体内的胆固醇的含量,其实很大一部分程度都是由基因造成的,并不是由于你摄入多少脂肪,因为你能摄入的胆固醇的量是一定的,很大程度上就是受到了当年这个制糖业推动的,心脏病元凶的调查的这样一波,不可靠的调查吧,所以讲这个故事就是说我们过去五十年很长一段时间,我们都错怪了脂肪。",
      "其实脂肪它本身并不像在过去五十年中,人们一直想的害处那么的大,糖我们一直觉得它好像危害没有那么大,其实糖的危害是非常非常大的,对我们的衰老对我们的记忆,对我们的情绪对我们的认知,可以说是伤害要比脂肪大的大的多,但是就因为当年有这种历史上的坏人,可以这么说,在更坏的人的推动之下,让历史的发展走了一个弯路,人们整个世界甚至是西方国家吧,花了可能半个世纪,才逐渐把这种misconception,这种错误的认知,逐渐逐渐扭转过来,那对于我们自己生活呢,就是吃饭之前看看包装。",
      "凡是包装上边有糖,sugar、maple syrup、reconstituted syrup,就是有各种各样跟糖差不多相关的这些东西,我到时候会单拍一期讲,这有上百种你就不要碰它,尽量不要碰,当然最好的办法就是说吃新鲜的东西,对吧,你买蔬菜水果里面是不含糖的,就算含糖它是天然的,以一种没有被破坏的方式产生的糖,那也要比你吃这些processed,food要强的多。",
    ],
    keyPoints: [
      "六个点能画出一条完美的线;二十二个点就是一片散点。选数据,就是用真实的数据说谎。",
      "糖业付了钱,脂肪背了锅——半个世纪才扭转。",
      "配料表上的糖有上百个名字;新鲜的永远比加工的强。",
    ],
    platformCaption:
      "1953 年,一位美国生理学家画了一张图:六个国家,脂肪吃得越多,心脏病越多,一条完美的线。\n后来统计学家把当时能拿到的 22 个国家全放上去——那条线就没了。他只挑了正好排成一条线的六个。\n2016 年公开的行业文件又补了一刀:糖业研究基金会付钱给哈佛学者,写综述把矛头指向脂肪。\n半个世纪,脂肪背了锅,糖躲在包装后面。\n买东西看一眼配料表:sugar、syrup、各种「糖」的名字,上百种。\n能吃新鲜的,就别吃加工的。\n\n#营养 #健康饮食 #糖 #脂肪 #科学史 #认知",
    platformTags: ["营养", "健康饮食", "糖", "脂肪", "科学史", "认知"],
  },
  {
    slug: "fi-sugar-names",
    series: "friends-intelligence",
    sequence: 15,
    title: "配料表上的糖,有 23 个化名",
    titleEn: "Sugar's 23 aliases",
    status: "published",
    publishedAt: "2026-09-25",
    language: "zh-Hans",
    durationSeconds: 293,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "看配料表只躲 Sugar 这个词,远远不够——糖有 23 个化名。",
    summary:
      "过去几十年我们把糖当成中性的;现在医学研究很清楚,游离糖对认知、情绪、代谢、胰岛素都有负面影响。可厂家很聪明,配料表上的糖有 23 个化名:化学名(sucrose、glucose、fructose、lactose),颜色和来源(beet、coconut、palm、cane、brown、white sugar,植物来源不等于更健康),糖浆和蜂蜜(honey、maple、glucose、corn、high-fructose corn syrup、brown rice、golden syrup、molasses),以及果汁和浓缩果汁——浓缩后剩下的就是糖。片中每个名字随他念出时停在屏幕上,最后随他的手势收成一个字:糖。给自己建一个反射:看到这些名字,都当成糖。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-sugar-names.mp4",
    aspect: "9:16",
    poster: "/videos/fi-sugar-names/poster.jpg",
    captions: "/videos/fi-sugar-names/captions.vtt",
    transcript: [
      "我最近在网上看到越来越多的讨论,关于糖的害处,我感到比较欣慰,因为在过去几十年里的话,我们其实对糖是一种中性的认识,就是在我们的过去几十年的认知中,糖并不是一个有害的东西,因为小孩子吃点糖吃个零食,做饭的时候加一些糖,甚至我们的买的食物的配料中,配上一些糖没有什么,也就是从近几年开始,越来越多的人在讨论过量的摄入糖,对身体的危害。",
      "这是一个很好的现象,很多医学研究都在非常清晰的表明,摄入糖,尤其是游离糖,会对我们的认知,对我们的情绪对我们的代谢,对我们的胰岛素、胰岛素抵抗,各种各样身体的机能,都会造成负面的影响。",
      "但是今天我想说的就是,我们在看食物配料表的时候的话,如果我们只是针对糖,Sugar 这个词来进行避免的话,那是远远不够的,因为我们的食品生产厂家,他是非常聪明的,他会把很多很多的原料,实际上是糖,他会用不同的形式来展现出来,所以说今天我就拍一条视频来给大家分享一下,什么东西在食品配料表中,非常常见,但它实际上本来还是糖。",
      "就其中有几类,最简单的一类的话,就是说非常诚实的这些厂商,他的糖的化学名称,比如说像这个蔗糖 Sucrose、葡萄糖,葡萄糖 Glucose,然后果糖 Fructose,还有乳糖 Lactose,这些的话就是非常明显的,大家都知道这些。",
      "就真的都是糖这是一类,但是第二类的话呢,就是说加上各种不同的颜色,甚至加上它这个植物的来源,那这些其实和糖,没有什么区别还是一样的,最简单的,比如说 Beet sugar,甜菜糖,就是那个 beetroot 里边的 sugar,还有这个 Coconut sugar,椰子糖,还有 Palm sugar,这个也是用的比较多的,棕榈糖,包括 Cane sugar,甚至按颜色来说的,比如 Brown sugar,White sugar,这些的话,它和我们第一类的化学糖的话,几乎是一样的。",
      "因为我们的化学糖的分子,是分子结晶,和从植物中提取出来的话,几乎在化学上是没有区别的,就是说从植物中提取出来的糖的话,并不代表它更健康,所以说这一类也是我们非常要注意的,那么第三类的话就更加隐蔽了,这一类的话就是说是糖浆蜂蜜,或者一些含糖的原料,那最典型的比如说 Honey,对吧,还有 Maple syrup,还有 Glucose syrup、Corn syrup,各种各样的 syrup,尤其是这个 High-fructose corn syrup,HFCS,这个是在美国非常常见,甚至包括一些 Brown rice syrup,Golden syrup,甚至这个糖蜜,叫 Molasses,这一套所谓的糖浆,它在化学成分上和糖也是没有什么区别的。",
      "实际上你看到它以后的话,你要意识到这个也是糖,最后一类呢就是说会更加隐蔽,就是各种各样的果汁,尤其是这种浓缩的果汁,因为果汁它在浓缩以后的话剩下的成分的话,这些有益的成分像维生素啊什么这些基本上都已经不存在了,都已经没有了,大部分剩下的话实际上就是糖本身,那最简单的就是说这个 Fruit juice concentrate,就是浓缩果汁,还有 Concentrated fruit juice,就这个 concentrated fruit juice,你就直接把它等价于糖,基本上是没有什么问题的,然后还有这些各种各样不同的具体的果汁,比如 Apple juice concentrate,Grape juice concentrate,它中间可能是含有 apple,可能是含有 grape,但是相比于真正的 grape,真正的 apple 而言,它的健康的功效,可以忽略不计,那么它带来的危害,从糖的角度来讲的话,是几乎一样的。",
      "包括各种各样的 constituted fruit juice,or reconstituted fruit juice,各种情况,它实际上都是一类事情,所以就是说今天我们讲了这么多的单词,这么多的不一样的成分配料表,但是我们实际上可以把它聚集到一起,其实最后的话都是——都是糖,如果你要认为糖有危害,那你看到这些不同配料表的时候的话,你可以给自己建立一个反射,这些东西指向的都是最后是同样的东西。",
    ],
    keyPoints: [
      "只躲 Sugar 这个词,远远不够:糖有 23 个化名。",
      "植物来源的糖,化学上和白糖没有区别,并不更健康。",
      "浓缩果汁去掉了有益成分,剩下的基本就是糖。",
    ],
    platformCaption:
      "过去几十年我们把糖当成中性的:小孩吃点、做饭加点、配料里放点,没什么。\n现在医学研究很清楚了:游离糖对认知、情绪、代谢、胰岛素都有负面影响。\n但你看配料表只躲 Sugar 这个词,远远不够。厂家很聪明,糖有 23 个化名:\n化学名:sucrose、glucose、fructose、lactose;\n颜色和来源:beet、coconut、palm、cane、brown、white sugar——植物来源不等于更健康;\n糖浆和蜂蜜:honey、maple、glucose、corn、high-fructose corn syrup、brown rice、golden syrup、molasses;\n果汁:fruit juice concentrate、concentrated fruit juice、apple/grape juice concentrate、reconstituted juice——浓缩后剩下的就是糖。\n给自己建一个反射:看到这些名字,都当成糖。\n\n#游离糖 #配料表 #健康饮食 #营养 #减糖 #食品标签",
    platformTags: ["游离糖", "配料表", "健康饮食", "营养", "减糖", "食品标签"],
  },
  {
    slug: "fi-glycation",
    series: "friends-intelligence",
    sequence: 16,
    title: "吃糖,就是把自己放进面包机烤",
    titleEn: "Glycation: sugar toasts you",
    status: "published",
    publishedAt: "2026-09-26",
    language: "zh-Hans",
    durationSeconds: 411,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "吃很多糖,就相当于把身体放进面包机里烤——这不是比喻,是同一个化学反应:糖化。",
    summary:
      "糖分子活性很高,会粘到蛋白质上,把蛋白质的结构打乱:链状缠成一团,两条本来无关的蛋白质中间长出不该有的连结。身体会修,但修复能力有限;长期高糖,修不过来的破坏越积越多,最后变成 AGEs——没法再修复的终端产物。胶原蛋白对糖化最敏感:有规律的弹簧结构变成板结的网,变硬、失去弹性和光泽,皮肤就是这么老的。面包在面包机里变褐,第一步也是糖粘上蛋白质——美拉德反应。片中的示意动画:糖分子粘上蛋白质、蛋白质缠成一团、胶原蛋白板结成网、一张脸随「少糖 → 长期高糖」滑块变老、面包片变褐。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-glycation.mp4",
    aspect: "9:16",
    poster: "/videos/fi-glycation/poster.jpg",
    captions: "/videos/fi-glycation/captions.vtt",
    transcript: [
      "如果我们每天吃很多糖,就相当于把我们的身体放在面包机上烤,烤得又香又脆,这是怎么回事呢,今天我来详细的讲一下",
      "当我们吃下糖以后,尤其是游离糖,糖分子在我们的血液中,实际上会激发体内的一种叫做 glycation 的反应,就是糖化反应,glycation 这个词的话,其实从词的构造上就非常可以表面理解,gly- 这个是一个词根,表示的就是甜的、糖的事情,那么其实有很多的英语单词,尤其是生化反应这块,都是由 gly 开头,那都是代表跟糖相关的一些生化反应,比如说我们刚才说的 glycation 就是糖化,那还有其他的一些的话,比如 glycolysis,糖酵解,-lysis 就是酵解,就是说分解葡萄糖,让葡萄糖释放能量的过程叫 glycolysis,其他的比如说有 glycogenesis,就是说糖原合成,就是把葡萄糖存成糖原,有几个小的葡萄糖分子合在一起,合成一个大的葡萄糖分子,那些跑马拉松的人可能都知道,我们要合成一些糖原以后,可以存在肝里或者肌肉里,肝糖原,肌糖原可以让我们的成绩提高,这叫 glycogenesis,这些都是跟糖相关的一些过程,但今天我们说的是 glycation,就是糖化的过程",
      "那糖在我们的身体中,具体是把什么东西糖化了呢,就是我们的蛋白质分子,可以理解为糖在我们的体内,功能是我们身体想让它做的事情,但是因为它的活性比较高,它还有一些我们不想让它发生的事情,就是它会去改变我们一些身体内蛋白质的结构,大约就可以理解为糖分子,它把我们身体中的某些蛋白质的结构改变了,然后它整个的这个分子结构,蛋白质的分子结构就会被打乱,比如说原来是一个链状,可能会缠成一团,原来两条不存在某种关系的蛋白质,中间可能会加一个支链,那么这种过程就会对蛋白质的功能造成一定的破坏",
      "衰老其实很多情况下就是因为这种破坏发生的,那么我们的身体会在不断的修复这种破坏,并不是说糖会进入我们的身体,把我们的蛋白质破坏以后的话,我们就没有办法修复了,我们的身体很厉害,我们会不断的修复这种过程,但是我们身体修复的能力是有限的,而且修复的速率是有限的,所以说我们体内的游离糖越多,在血液中在身体的各种组织液中,我们身体修复的压力就越大,那么如果我们要是长期处在一种高糖的状态下,那么身体就会最终出现很多很多无法修复的状态,那么这就是一个衰老、一个老化的过程",
      "这种无法修复的状态的话,很多情况是因为这种糖化的一种终端产品积攒的太多,它叫 AGE,就是 Advanced,Glycation End,Products,就相当于是说,你可以理解为,开始的蛋白质经过糖化以后,可以进入一种可以修复的过程,但是又被糖化又被更加糖化,它的结构进一步破坏,一直破坏到一种非常 Advanced 的终端状态,它没有办法再被修复了,它就是一个 End,Products,那就是没有作用了,就相当于蛋白质被破坏了",
      "刚才可能一直讲的比较抽象,我们具体看一个例子,比如说我们都知道胶原蛋白是一种很好的东西,我们经常说要吃阿胶、要吃鸡蛋,要吃蛋白质,补充胶原蛋白,可以让人的脸显得很嫩对吧,尤其是很多女生喜欢脸上都是充满了胶原蛋白,显着年轻的感觉,那么胶原蛋白其实上就是对糖化这个过程非常敏感的一种蛋白",
      "如果我们要是常年吃糖,身体一直保存在一个高糖的这种状态下的话,胶原蛋白它就会有一种非常有规律的结构,变成一种无规律的一种网状结构,就是说一个蛋白质分子和另外一个蛋白质分子,中间会因为糖化出现很多很多不应该出现的连结,那么这种连结出现多了以后的话,在身体无法及时修复的情况下,那么胶原蛋白就会变成一种板结的,一种硬硬的、失去弹性的,失去光泽的状态,那就是你的胶原,就是你这种青春的面庞,非常亮丽的、充满弹性的,充满水水感的这种皮肤就不复存在了,那么表现出来的话实际上就是一种皮肤的老化,所以说一切的一切归结到最后,就是说如果你少吃糖,你可以更加保住你的青春容颜",
      "那么我们回到最开始说的,为什么这个糖化的过程会和烤面包有关系呢,这是因为我们把一片面包放到面包机里,然后开始烤最后变成那种褐色的那种脆脆的那种状态,和糖化 glycation 这个过程非常相像,它过程中也是面包中的淀粉分解,分解出的一些糖分子,然后和面包中的蛋白质经过一个经过结合,它中间就是和 glycation 非常相像的一个化学过程,当然面包烤完以后的话,后面还有更复杂的过程,比如说 caramelization,就是这种 caramelize,焦糖化,然后还有就是后面有著名的美拉德反应,就是 Maillard,reaction,这些过程最后给了面包这种丰富的烤熟了以后这种香气,但是第一步的话和我们身体内的糖,去攻击我们身体内的蛋白质的过程非常相像",
      "所以说你就可以粗浅的记住,就相当于把我们身体的细胞,把我们身体里的蛋白质分子的结构,放到了面包机里,让它扭曲变形变成了褐色的焦焦的,那实际上从感官上讲,你也可以知道这是一个老化的过程,所以说,说一千道一万,就是如果能维持我们身体是一个低摄入糖,整体是一个低糖的环境的话,的确是可以延缓方方面面机体的衰老",
    ],
    keyPoints: [
      "糖化:糖粘到蛋白质上,不经过酶,自己就发生。",
      "修复能力有限,反复糖化后变成 AGEs,没法再修。",
      "胶原蛋白对糖化最敏感:板结、变硬、失去弹性和光泽。",
    ],
    platformCaption:
      "吃很多糖,就相当于把身体放进面包机里烤——烤得又香又脆。\n这不是比喻,是同一个化学反应:糖化(glycation)。\n糖分子活性很高,会粘到蛋白质上,把蛋白质的结构打乱:链状缠成一团,两条本来无关的蛋白质中间长出不该有的连结。\n身体会修,但修复能力有限。长期高糖,修不过来的破坏越积越多,最后变成 AGEs——没法再修复的终端产物。\n胶原蛋白对糖化最敏感:有规律的弹簧结构变成板结的网,变硬、失去弹性和光泽。那张亮丽、有弹性、水水的脸,就是这么没的。\n面包在面包机里变褐,第一步就是糖粘上蛋白质——美拉德反应。\n所以说一千道一万:少吃糖,是在保住你的青春容颜。\n\n#糖化 #抗衰老 #胶原蛋白 #少吃糖 #皮肤管理 #营养",
    platformTags: ["糖化", "抗衰老", "胶原蛋白", "少吃糖", "皮肤管理", "营养"],
  },
  {
    slug: "fi-brain-brake",
    series: "friends-intelligence",
    sequence: 17,
    title: "晚上忍不住吃甜的,不是你意志薄弱",
    titleEn: "The brain's brake is rationed",
    status: "published",
    publishedAt: "2026-09-28",
    language: "zh-Hans",
    durationSeconds: 367,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "大脑有一个很少人知道的单独功能——刹车(inhibition),而且每天能踩的次数是有限的。",
    summary:
      "脑科学家把大脑的功能分成几类:理解、记忆、回忆,还有一个很少人知道的——刹车(inhibition)。它是一个单独的功能:东北的小孩会去舔铁棒,是因为刹车还没长好;刹车那部分脑区受损的病人,看到热气腾腾的柏油路会真的光脚踩上去;赌博成瘾和刹车受损互相拖累。它每天能踩的次数有限:不怼同事、还是去上班、没发火、不打孩子,一天下来已经刹了很多次车,所以早上不想吃的巧克力晚上累了就忍不住。办法不靠刹车,靠环境:零食放进看不见的地方,省下来的刹车用到真正重要的事情上。片中的示意动画:四个功能、铁棒、一天的刹车余量、两种环境;另有一张诚实的注脚——「每天次数有限」的自我损耗理论 2016 年后有争议,但现象很真实。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-brain-brake.mp4",
    aspect: "9:16",
    poster: "/videos/fi-brain-brake/poster.jpg",
    captions: "/videos/fi-brain-brake/captions.vtt",
    transcript: [
      "我们的大脑有一个神奇的功能叫刹车",
      "脑科学家把我们的大脑的功能分成几大类,首先就是 understand,理解,我们看到一些信息会知道是怎么回事,第二个是 memorize,就是记住,我们理解以后把我们理解的事情放到记忆里面,第三个叫 recall,就是回忆起来,我们把脑海深处记住的东西再调出来,第四个功能就是 inhibition,就是刹车这种功能,我们对前三个功能就是理解记忆和回忆研究的比较多,但是很多人不知道大脑的刹车其实是一个单独的一个功能",
      "其实人脑这种刹车的功能的话是很有意思的,有一些比如说像东北的冷天,小孩子们为什么会去用舌头舔那个大铁棒子,这其实背后有脑科学的原理,就是我们看到那个大铁棒子,正常人的脑海中会想到,哦可能舔上舌头会粘住,但是这个事情还挺有意思,到底会不会粘住呢,那成年人可能不会去这么做,是因为成年人的大脑,他发育的比较完全,他会踩刹车的能力比较强,有一些小孩子,他踩刹车的能力还没有完全发育出来,所以他会情不自禁的,抑制不住自己的这种冲动,他就要伸舌头去舔,最后舌头粘到了上面,当然这个可能是更多的是传说,但是就是说背后的脑科学的机制是这样的",
      "就是说在一些大脑结构受损的人中,会出现一种特别的情况,就是我们正常人,比如说看到外面的路面,柏油路面非常光滑,甚至有点烫我们想,哎呦这如果我脚踩上去是什么感觉,但是我不会这么做,因为我脚可能会烫伤而且在,柏油路面上走路,这是一个很奇怪的行为对吧,看着好像这个人精神不太正常,但是关于大脑刹车这个部分,脑结构受损的病人,他就没有办法,抑制住自己这种冲动,他看到这种柏油路面,热气腾腾的,他就一定要去感受一下,这个柏油路面踩上去是什么感觉,所以说他就会真的会去,光着脚踩上去",
      "还有更多的例子,就是说有一些研究发现,关于赌博成瘾,他们在脑子中刹车的那一部分的功能的话,实际上是要受损一些的,所以就是说实际上,如果你的大脑刹车这部分功能受损,那么你就更容易赌博成瘾,更容易接触这些成瘾的东西,反过来说,如果你要是经常接触这些刺激性的,让人成瘾的东西,你大脑中的这些刹车功能也会受损",
      "那么这个刹车的功能是一个非常神奇的功能,就是说他每天可以刹车的次数是有限的,这个是很有意思的事情,为什么这么说呢,你就可以想象一下如果我们人体是一个机器,是一个汽车的话,你每天可以踩刹车的总数有限,所以说你就要尝试把它放在最有用的地方",
      "这个可以和我们的营养息息相关,举个简单的例子,你可以想一下自己,早上起来的时候,就算是看到那些巧克力啊,零食啊糖啊,你可能也不是那么想吃,你会看到以后觉得好像还好,但是如果到一天晚上稍微晚一些时候,你比较疲倦比较累的时候呢,你看到那些糖就会不由自主的会去吃",
      "这个实际上就是因为你在一天的过程中,你大脑不知不觉的已经踩过很多很多次刹车了,比如在工作中,你看到有人对你说什么话,你要摁住自己说,千万不要怼他,对吧,这是一次刹车,你在路上走的时候,我今天实在是不想去上班了,但是我还是要去上班,这也是一次刹车,你看到孩子跟你嚷跟你闹,你想揍他,你说不行不能打孩子,这也是一次刹车,不知不觉的一天中你已经刹了很多次车,所以说到一天中晚些时候的话,尤其是你比较疲惫比较累的时候的话,这个刹车的仓库已经变得很少了,很 empty 了,所以说你就没有能力刹车,你就会去伸手拿你那个想吃的巧克力",
      "那么知道我们大脑这种刹车的功能以后的话,我们有什么需要自己做的呢,实际上就是说可以有意识的减少你需要刹车的次数,就还是用我们营养健康饮食这个方面来做例子,你看到巧克力以后的话,不去伸手拿它,虽然你什么都没有做,但是实际上你脑子里是踩了一次刹车的",
      "那么你就可以创造一种不需要你大脑踩刹车的这种环境,那最简单的办法就是说把这些零食,巧克力什么的放到一个不容易看到的地方,你想你没有看到它,你脑子没有想起它来,那你就不需要踩刹车,你就省了一次刹车的机会,你就可以把它用在其他的地方,这也就是为什么很多讲这种就是习惯的书,就是说你要创造一个可以给自己一个健康生活的环境的重要性,就是说你什么东西都是一个健康的临时的饮食的环境,那你就不需要踩那么多刹车,所以说不知不觉的你就会做很多正确的决定",
      "总结到我们日常生活中,就是说珍惜你大脑的刹车功能,每天尽量不要让它去有太多的需要刹车的事情,而真正需要刹车的事情,你要把这个珍贵的资源用到刀刃上",
    ],
    keyPoints: [
      "刹车(inhibition)是大脑一个单独的功能,和理解、记忆、回忆并列。",
      "一天里每一次忍住都在消耗它,晚上累了仓库就空了。",
      "别靠刹车,靠环境:看不见的零食不需要踩刹车。",
    ],
    platformCaption:
      "脑科学家把大脑的功能分成几类:理解、记忆、回忆,还有一个很少人知道的——刹车(inhibition)。\n它是一个单独的功能:东北的小孩会去舔铁棒,是因为刹车还没长好;刹车那部分脑区受损的病人,看到热气腾腾的柏油路会真的光脚踩上去;赌博成瘾和刹车受损,互相拖累。\n它还有一个特点:每天能踩的次数是有限的。\n不怼同事、还是去上班、没发火、不打孩子——一天下来你已经刹了很多次车。所以早上不想吃的巧克力,晚上累了就忍不住:不是你意志薄弱,是刹车仓库空了。\n所以别靠刹车,靠环境:零食放进看不见的地方,你就不需要踩那一脚。省下来的刹车,用到真正重要的事情上。\n\n#自控力 #大脑 #脑科学 #少吃糖 #习惯养成 #营养",
    platformTags: ["自控力", "大脑", "脑科学", "少吃糖", "习惯养成", "营养"],
  },
  {
    slug: "fi-insulin-rollercoaster",
    series: "friends-intelligence",
    sequence: 18,
    title: "为什么有的人从容,有的人一点事就慌",
    titleEn: "The blood-sugar roller coaster",
    status: "published",
    publishedAt: "2026-09-30",
    language: "zh-Hans",
    durationSeconds: 425,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "有的人不管多忙都从容淡定,有的人一点事就急赤白脸、手心出汗——这可能不是修养,是血糖有多稳定。",
    summary:
      "细胞上有门,血糖从门进;开门的钥匙是胰岛素。敏感的细胞,一点胰岛素门就开了,血糖平稳,人也平和。长期压力大、睡不好、吃高糖,细胞对胰岛素不敏感了(胰岛素抵抗):血里糖很多,细胞却拿不到;身体只好释放更多胰岛素,细胞更不敏感——恶性循环。习惯了大剂量以后,稍微饿一点身体就一下放出很多胰岛素,把血糖压得过低:大脑先缺,脑雾、听不进话;身体再放肾上腺素救场,于是手心出汗、心跳加快、脸发白。让细胞变敏感的三件事:少吃甜食(含糖饮料和果汁最快);吃饭先蔬菜纤维再米饭面条;吃完饭动一动。片中的示意动画:细胞的门和钥匙、生锈的门、血糖过山车、血糖压过低时的身体警报、吃饭顺序的两个盘子、饭后走一走。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-insulin-rollercoaster.mp4",
    aspect: "9:16",
    poster: "/videos/fi-insulin-rollercoaster/poster.jpg",
    captions: "/videos/fi-insulin-rollercoaster/captions.vtt",
    transcript: [
      "你有没有想过,为什么有的人不管怎么忙,好像都是很从容淡定,有的人好像稍微,遇到一些事情的话,就会非常急赤白脸的,非常慌张,有的时候手心出汗,脑门出汗,然后一副过不下去了的样子,其实这个可能不是个人修养原因,可能是生理层面的原因,是血糖有多稳定的一个影响",
      "我们今天就把血糖和胰岛素,胰岛素抵抗,拆开了揉碎了讲一下,到底是怎么回事,我们的细胞,它平时上面有一些开关,这些开关的话,我们也可以把它叫通道,血糖是通过这些通道,进入这些细胞的,那么平时呢,这些开关不是完全打开的状态,那打开这个细胞的通道和开关,让血糖进入细胞的话,它是通过胰岛素来作用的,也就是说,当我们的身体觉察到我们的细胞,缺少能量了,需要让细胞得到一些糖的供给,那么身体就会分泌一些胰岛素,告诉这个细胞说 好,你可以把通道打开,有一些血糖需要进来",
      "那正常情况下,我们的细胞,对胰岛素是非常非常敏感的,也就是说身体只要,释放很少的一些胰岛素,我们的细胞就应该得到这个信号,让血糖进去,那么我们身体里的血糖呢,也就不会累积的特别多,那整体上,人就会处于一种,血糖比较平稳的状态,比较平和",
      "但是 如果要是说我们长期处于,一种工作压力大,睡眠不好,长期吃高糖的食品的,这种状态的话,我们的身体就会进入,一种胰岛素抵抗的状态,那我们身体的细胞,对胰岛素的敏感性就会降低,这个就是著名的,insulin sensitivity,当我们的身体的细胞对胰岛素的,敏感性降低的时候的话,就会带来很多很多的麻烦",
      "这种情况下,细胞已经缺少能量,我们身体会发送胰岛素,告诉细胞说,可以将血糖的通道打开了,但是因为,细胞已经对胰岛素不敏感了,它没有听到这个信号,或者说只听到一点点这个信号,它的通道只打开了一点点",
      "那么就造成一种情况,就是说我们,血液中的糖的浓度很高,但是我们的细胞却,还是得不到能量供给,那这种的话就会非常麻烦,一方面的话,就是说我们的身体,就会进一步加大胰岛素的供给,因为我们的身体会觉得,我还是很缺少能量,所以说我要加大,更多的胰岛素供给,让细胞的通道进一步打开,那么这种情况下反而会对细胞的,胰岛素敏感性进一步降低,因为你长期泡,在一个高胰岛素的环境中,它已经见怪不怪了,觉得这个东西很正常,所以说这是一个恶性循环",
      "另外一方面呢,就是说我们的身体释放了,很多很多胰岛素以后的话,会造成一种不好的习惯或者惯性,就是说有一点点需求,人身体有一点点需要能量的,这种情况发生的时候,我们身体就会释放过多的胰岛素,这是因为我们身体知道了,释放少的胰岛素不够,身体的细胞得不到能量",
      "所以说这就会为什么造成有些人,稍微饿一点的话就会心慌脾气急,是因为我们身体需要能量的时候,他的身体一下,释放了很多的胰岛素,有的时候会把血糖压得过低,相当于是说过多的,血糖进入了细胞,那你身体内血液中,血糖就不够,血糖过低以后的话,就会造成一系列的问题",
      "比如说你大脑功能不足,因为大脑的话会平时占,到大约静息状态下20%的能量,大脑功能不足的话就是,你会有脑雾,你会听不进别人说什么,你会比较晕 对吧,然后还有就是说,血糖如果过低的话,你会身体会代偿性的,释放一些肾上腺素,就是adrenaline,因为肾上腺素也有刺激,血糖提高的作用,但是肾上腺素带来的,代价就是你手心出汗,心跳加快 脸发白,脑门出汗,实际上这是一种你在迎战,在应激 是你远古时代看到,大老虎的时候那种反应",
      "所以说这一系列变化都会在你的,血糖过高过低,过高过低,这种roller coaster坐过山车,这种过程中出现,所以说我们要怎样尽量避免,这种血糖坐过山车这种情况出现,尽量让我们的细胞,对胰岛素很敏感呢",
      "其实就是有意识地控制,我们血糖的上下波动,比如说最简单的,吃饭的顺序,我们吃饭的时候的话,不要直接上来就干那些糖,就是吃那些糖相关的东西,米饭啊 面条啊 面包啊,什么这些,不要先吃它,尽量先吃一些纤维比较多的食物,比如蔬菜 最简单,黄瓜 西红柿,胡萝卜,你一盘子里,一份饭里头如果有这些食物,那你先吃它,然后再去吃含糖的东西,就会给你身体一个机会,不会一下去吸收很多带糖的东西",
      "第二个就是说,吃完了以后,所谓的稍微运动一下,饭后百步走 活到九十九,这个是非常有道理的,因为你吃完了饭以后的话,整体体内会有,一个血糖升高的过程,但是这个时候你运动,那会消耗掉一部分血糖,那就会阻止你的血糖,很快地在你的体内累积,从而减少你的胰岛素,会一下被拉得很高",
      "其他的就是更加常识的,比如说少喝含糖饮料,少喝果汁,这些都是很有作用的,因为液体的吸收是非常快的,如果我们要是经常,喝含糖的饮料的话,其实比你吃米饭面条的,一些糖还要危害更大一些",
      "所以说最后的话,总结起来的话,我们可以用,一个比喻的说法来总结,就是说 你的细胞越敏感,就是对胰岛素越敏感,那么你整个的人,就会变得越淡定平和,所以说如果,你要想成为一个从容淡定的人,你就要尽量给你的细胞创造,一个变成敏感的细胞的环境,那就是少吃甜食,吃饭注意顺序,吃完饭以后稍微动一动",
    ],
    keyPoints: [
      "胰岛素是开门的钥匙;敏感的细胞一点钥匙就开门,血糖平稳。",
      "胰岛素抵抗是恶性循环:胰岛素越多,细胞越不敏感。",
      "血糖压得过低时,身体放肾上腺素救场——心慌、出汗、脸发白。",
    ],
    platformCaption:
      "有的人不管多忙都从容淡定,有的人一点事就急赤白脸、手心出汗。这可能不是修养,是血糖有多稳定。\n细胞上有门,血糖从门进;开门的钥匙是胰岛素。敏感的细胞,一点胰岛素门就开了,血糖平稳,人也平和。\n长期压力大、睡不好、吃高糖,细胞就对胰岛素不敏感了(胰岛素抵抗):血里糖很多,细胞却拿不到;身体只好释放更多胰岛素,细胞更不敏感——恶性循环。\n习惯了大剂量以后,稍微饿一点身体就一下放出很多胰岛素,把血糖压得过低:大脑(静息时占 20% 能量)先缺,脑雾、听不进话;身体再放肾上腺素救场,于是手心出汗、心跳加快、脸发白——远古看到老虎的反应,只是这次是因为一顿饭。\n让细胞变敏感的三件事:少吃甜食(含糖饮料和果汁最快);吃饭先蔬菜纤维,再米饭面条;吃完饭动一动。\n细胞越敏感,人越淡定。\n\n#血糖 #胰岛素抵抗 #情绪稳定 #健康饮食 #少吃糖 #营养",
    platformTags: ["血糖", "胰岛素抵抗", "情绪稳定", "健康饮食", "少吃糖", "营养"],
  },
  {
    slug: "fi-fatty-acid",
    series: "friends-intelligence",
    sequence: 19,
    title: "总吃油炸食品,你的细胞会变得又僵又硬",
    titleEn: "Omega-3 vs Omega-6: fried food stiffens your cells",
    status: "published",
    publishedAt: "2026-10-01",
    language: "zh-Hans",
    durationSeconds: 321,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "为什么总吃油炸食品,细胞会从晶莹剔透变得又僵又硬?从分子层面一次讲清楚。",
    summary:
      "细胞的表面是一层脂肪酸分子(磷脂双分子层)。脂肪酸是一条碳原子的链,从 Omega 端数,第一个双键在第 3 位叫 Omega-3,在第 6 位叫 Omega-6。细胞膜里 Omega-3 的比例越高,膜越柔韧、越通透,胰岛素抵抗和炎症也越低;而细胞里的比例基本就是吃进去的比例。Omega-3 来自深海鱼、亚麻籽、核桃和新鲜的深色蔬菜;Omega-6 来自油炸食品、膨化零食、种子油和鸡皮。片中有三处说明:橄榄油主要是 Omega-9,不是 Omega-3 的主要来源;Omega-3 更软的教科书解释是双键让链子拐弯、排不紧(片中的绳子比喻是简化讲法);让细胞膜变硬的主要是饱和脂肪和反式脂肪,Omega-6 过多的问题是促炎。片中的示意动画:会变硬的细胞、碳链和双键的位置、单键与双键、绳子比喻、柔韧与僵硬的细胞膜、盘子比例变成细胞比例。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-fatty-acid.mp4",
    aspect: "9:16",
    poster: "/videos/fi-fatty-acid/poster.jpg",
    captions: "/videos/fi-fatty-acid/captions.vtt",
    transcript: [
      "为什么总是吃油炸食品,你的细胞就会从晶莹剔透,变得又僵又硬,我们今天就直接从分子层面一次把它讲清楚,这个背后的原理是Omega-3和Omega-6,脂肪酸分子的不同,脂肪酸分子Omega-3和Omega-6,可能大名鼎鼎,很多人都听说过,比如说要吃一些鱼油,要吃一些,富含深色蔬菜的菜肴,或者是说要多吃一些橄榄油,因为它们中间含Omega-3的,脂肪酸含量比较高,细胞的表面的话是一层磷脂双分子层,我们高中生物课如果大家有印象的话可能还记得,磷脂双分子实际上就是脂肪酸分子的一种",
      "那么这个脂肪酸分子它可以粗略地分为两类,一类就是Omega-6一类是Omega-3,那Omega到底是什么意思,它是脂肪酸分子的一端,大家就可以把脂肪酸分子想象成一个链,上面是一个一个的点,这些点的话就是碳原子,那么Omega你就可以把它理解为一端,其中Omega-3,这种脂肪酸分子就是说它在第三个节点处,从开端数第三个节点处有一个碳碳双键",
      "那么同样的道理Omega-6脂肪酸分子,就是说从最开始的开端第六个节点处有一个碳碳双键,这就是它们本质的不同,那么碳碳双键 和碳碳单键相比的话它肯定是更牢固的,你就可以理解为两个小球中间有,两个连接 它是更加稳固,那么这个碳碳双键出现在第三个节点的位置就是更靠近一端,就要比出现在第六个节点的位置,可以让整个的分子的话柔韧性更好,你就可以想象一根绳子",
      "在靠近绳子一端的处有一个比较紧实的地方一个硬的地方,那整个绳子就会比较柔软,如果要是靠近绳子中间的部分有一个比较硬的地方那么整根绳子就会显得比较僵硬,这就是为什么我们会说,Omega-3脂肪酸分子要比Omega-6脂肪酸分子,更加具有柔韧性,那么因为我们的细胞表面就是一层,磷脂也就是脂肪酸分子层,所以说如果细胞表面的脂肪酸分子含有的,Omega-3的比例越高,那么整体细胞膜的柔韧性也就越好,细胞膜的柔韧性越好它带来的结果,就是通透性越强整体更加灵活 更加柔软,那么就代表着你胰岛素抵抗,这个情况的降低,发炎的情况降低通透性更好,反应出到人体上整体上你就是会更健康",
      "那么我们怎么才能提高,我们体内 Omega-3脂肪酸分子的含量呢很简单,因为我们整体体内的lipid profile,就是说脂肪Omega-3和Omega-6,这两种不同脂肪酸分子的比例,基本上就是和你吃进去的,脂肪的比例是一样的,就是你吃进去的脂肪里边的,Omega-3和Omega-6它们的比例是什么样,那经过一段时间以后的话,你体内的细胞比例是同样的,所以我们就要争取多吃一些Omega-3,那么什么东西富含Omega-3呢就是我们视频开头说的,深海的鱼 橄榄油,深色的蔬菜,或者说新鲜的蔬菜这些都是富含Omega-3的,那么什么东西富含Omega-6呢,就是著名的油炸食品膨化食品 零食,包括动物的脂肪,以及动物的表皮比如说鸡皮,所以说油炸鸡皮,这种是一个非常非常不健康的食品,所以说我们如果要是经常吃油炸食品,就是让我们摄入了大量的Omega-6 脂肪酸,那么我们体内的,细胞就会由这种晶莹剔透的状态,变成了这种又僵又硬的状态,那对应的人也就变老了,所以说我们如果要是从,lipid profile,就是脂肪酸比例的这个角度来讲,保持健康活力那就吃正确的东西,尽量少吃油炸食品",
    ],
    keyPoints: [
      "Omega-3 和 Omega-6 的区别:第一个双键在第 3 位还是第 6 位。",
      "细胞膜里 Omega-3 比例越高,膜越柔韧通透。",
      "细胞里的比例就是盘子里的比例:想换细胞,先换盘子。",
    ],
    platformCaption:
      "为什么总吃油炸食品,细胞会从晶莹剔透变得又僵又硬?\n细胞的表面是一层脂肪酸分子(磷脂双分子层)。脂肪酸是一条碳原子的链,从 Omega 端数,第一个双键在第 3 位叫 Omega-3,在第 6 位叫 Omega-6。\n细胞膜里 Omega-3 的比例越高,膜越柔韧、越通透,胰岛素抵抗和炎症也越低。\n而你细胞里的比例,基本就是你吃进去的比例:过一段时间,盘子里是什么,细胞膜就是什么。\nOmega-3:深海鱼、亚麻籽、核桃、新鲜的深色蔬菜。\nOmega-6:油炸食品、膨化零食、种子油、鸡皮。\n想换一身细胞,先换盘子。\n\n#Omega3 #脂肪酸 #油炸食品 #抗衰老 #健康饮食 #营养",
    platformTags: ["Omega3", "脂肪酸", "油炸食品", "抗衰老", "健康饮食", "营养"],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-also-sugar",
    series: "friends-intelligence",
    sequence: 20,
    title: "配料表上这些名字,其实都是糖",
    titleEn: "That is sugar, too",
    status: "published",
    publishedAt: "2026-10-03",
    language: "zh-Hans",
    durationSeconds: 47,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "逛超市,看配料表,问了十次「这是啥」——答案都一样:糖。",
    summary:
      "这一集没有出镜,是一部画出来的小短片:一个提着购物篮的顾客,在超市里一样一样举起来问「这是啥」,抱着胳膊的店员板着脸回答。Maple syrup、Honey、Coconut sugar、Glucose syrup、Corn syrup、Molasses、Agave、Brown rice syrup、浓缩果汁、复原果汁——包装上写着天然、0 蔗糖、不加糖,配料表里都是糖。只有一样东西没有配料表:一个完整的苹果。按世界卫生组织的定义,这十样都算游离糖;完整水果里的糖不算。是《糖,不一定叫 Sugar》那一集的续篇。两个小人不说人话,只发出游戏里那种小音,台词都在气泡里。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-also-sugar.mp4",
    aspect: "9:16",
    poster: "/videos/fi-also-sugar/poster.jpg",
    transcript: [
      "顾客:配料表第一个:Maple syrup?这是啥? 店员:糖。",
      "顾客:那 Honey 呢?纯天然的! 店员:也是糖。",
      "顾客:Coconut sugar!椰子做的! 店员:还是糖。",
      "顾客:Glucose syrup? 店员:糖。 顾客:Corn syrup? 店员:糖。 顾客:Molasses? 店员:糖。 顾客:Agave? 店员:糖。 顾客:Brown rice syrup? 店员:糖。",
      "顾客:嘿嘿,浓缩果汁!这可是水果! 店员:……糖。",
      "顾客:Reconstituted juice 总行了吧? 店员:兑回水,还是糖。",
      "顾客:……那这个呢?(一个完整的苹果) 店员:这个,吃吧。",
      "顾客:对了,您贵姓? 店员:免贵,姓唐。 顾客:也是糖!!!",
      "看到这些名字,都当成糖。完整的水果,不算。(游离糖的定义来自世界卫生组织,2015)",
    ],
    keyPoints: [
      "枫糖浆、蜂蜜、椰子糖、各种糖浆、浓缩果汁、复原果汁:配料表上都是糖。",
      "包装上的「天然」「0 蔗糖」「不加糖」,不等于没有游离糖。",
      "完整的水果没有配料表,它的糖不算游离糖。",
    ],
    platformCaption:
      "逛超市,看配料表,问了十次「这是啥」。\n答案都一样。\nMaple syrup、Honey、Coconut sugar、Glucose syrup、Corn syrup、Molasses、Agave、Brown rice syrup、浓缩果汁、复原果汁 —— 包装上写着天然、0 蔗糖、不加糖,配料表里都是糖。\n只有一样东西没有配料表:一个完整的水果。\n之前那期讲过糖的 23 个化名,这期换两个小人演一遍。\n\n#配料表 #游离糖 #减糖 #健康饮食 #营养 #逛超市",
    platformTags: ["配料表", "游离糖", "减糖", "健康饮食", "营养", "逛超市"],
  },
  {
    slug: "fi-trans-fat",
    series: "friends-intelligence",
    sequence: 21,
    title: "油一冒烟,你就在给自己做反式脂肪",
    titleEn: "When the oil smokes, you are making trans fat",
    status: "published",
    publishedAt: "2026-10-04",
    language: "zh-Hans",
    durationSeconds: 145,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "做饭的时候别让油冒烟——冒烟的过程,就是把脂肪变成反式脂肪的过程。",
    summary:
      "自然界的脂肪大多是顺式的,分子中间有一个弯;反式脂肪多半是工业加工出来的,分子是直的。两种长得太像,身体组装细胞膜时分不清,吃进去什么比例,膜里就是什么比例。装进去以后最大的问题是脂代谢:它给胆固醇合成系统发了错误的信号,鼓励身体合成更多不好的胆固醇(LDL),日积月累挂在血管壁上,心血管疾病的风险就上去了。两件事:少吃油炸和膨化零食;做饭别让油冒烟,看看油瓶标签上的烟点,炒菜别超过它。这是第一条按全漏斗数据的三个杠杆做的片子:冷开场、2 分 21 秒、封面大字和标题说同一句话。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-trans-fat.mp4",
    aspect: "9:16",
    poster: "/videos/fi-trans-fat/poster.jpg",
    captions: "/videos/fi-trans-fat/captions.vtt",
    transcript: [
      "做饭的时候尽量不要让你的油冒烟,因为冒烟的过程的话,实际上就是把脂肪变成反式脂肪的一种过程,那么反式脂肪为什么不好呢,所谓反式脂肪,它是相比于顺式脂肪而言的,顺式脂肪是最常见的脂肪,是我们自然界中各种脂肪的一种普遍形态,那么顺式脂肪它的分子结构是这种弯弯的结构,你就可以大约理解为,脂肪的分子是一个,中间有一个折处,那么反式脂肪是自然界中不太常见的一种状态,主要是由于我们的工业化生产的一些结果,带来的一些反式脂肪,它的分子结构是一种直直的结构,大约碳碳双键是在另外一侧,所以叫反式脂肪,它们这两种分子的不同差别不是很大,所以说我们人体在组装细胞,尤其是细胞膜的过程中,就会不区别它们,就是说你吃的食品中,含有什么脂肪,我们的身体就会把这种脂肪按照几乎,你吃进去食品的比例组装到细胞膜中,如果组装到细胞膜中以后的话,反式脂肪它除了会影响我们细胞膜的通透性,影响我们细胞膜的一些正常功能以外,最大的一个问题就是它会影响我们人体的脂代谢系统,也就是最具体来说反式脂肪的存在,就会给我们身体胆固醇的合成这个系统,监测系统发出一个错误的信号,它会鼓励我们的胆固醇合成的系统合成更多的,low density cholesterol就是 LDL,LDL 是一种不好的胆固醇,你可能听医生说过胆固醇分好的和不好的,我们要争取让我们的好胆固醇的含量增加,不好的胆固醇含量降低,这种不好的胆固醇时间长了以后日积月累,可能会挂在我们的心血管壁上,最后最终造成增加心血管疾病的风险",
      "那么具体我们怎么做呢,除了少吃一些油炸膨化零食以外的话,还有一个需要做的就是,做饭之前的话,读一读你的油上面的 label,就是那个标签看看它的烟点是多少,炒菜的时候不要超过那个温度就可以了",
    ],
    keyPoints: [
      "顺式是弯的,反式是直的,身体组装细胞膜时分不清。",
      "反式脂肪给胆固醇合成发错误信号,不好的胆固醇(LDL)变多。",
      "少吃油炸和膨化零食;炒菜别让油超过烟点。",
    ],
    platformCaption:
      "做饭的时候别让油冒烟——冒烟的过程,就是把脂肪变成反式脂肪的过程。那反式脂肪到底坏在哪?\n自然界的脂肪大多是顺式的:分子中间有一个弯。反式脂肪多半是工业加工出来的:分子是直的。\n两种长得太像,身体组装细胞膜的时候分不清,你吃进去什么比例,膜里就是什么比例。\n装进去以后,除了影响细胞膜,最大的问题是脂代谢:它给胆固醇合成系统发了错误的信号,鼓励身体合成更多不好的胆固醇(LDL)。\n不好的胆固醇日积月累挂在血管壁上,心血管疾病的风险就上去了。\n两件事:少吃油炸和膨化零食;做饭别让油冒烟——看看油瓶标签上的烟点,炒菜别超过它。\n\n#反式脂肪 #胆固醇 #健康饮食 #油炸食品 #心血管 #营养",
    platformTags: ["反式脂肪", "胆固醇", "健康饮食", "油炸食品", "心血管", "营养"],
  },
  {
    slug: "fi-free-radical",
    series: "friends-intelligence",
    sequence: 22,
    title: "五颜六色的蔬果,才是真的抗氧化",
    titleEn: "Colourful produce is the real antioxidant",
    status: "published",
    publishedAt: "2026-10-05",
    language: "zh-Hans",
    durationSeconds: 221,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "都说抗衰老要抗氧化,那到底什么是抗氧化?把身体想成一台高速运转的机器,只要它在转,就会冒火花。",
    summary:
      "身体是一台高速运转的机器,运转就会冒火花,这些火花就是自由基(free radical)。它特别会抢电子:碰到哪个分子,就把人家关键部位的电子拿走,那个分子就失效了;超氧自由基(superoxide)是更大的火花。身体自带清理系统,但紫外线、睡不好、压力大、吃得不健康时,火花产生得比清理得快。大自然的答案是抗氧化剂(antioxidants):它主动给自由基一个电子,火花就安静了;来源最好的是新鲜的、五颜六色的蔬菜和水果。片中两处实拍是 Hao 当天给女儿做的下午茶:黄瓜、胡萝卜、蓝莓、树莓。示意动画:冒火花的机器、被抢走电子的蛋白质、超氧自由基、漫过红线的水箱、蔬果援军、递出一个电子的蓝莓。",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-free-radical.mp4",
    aspect: "9:16",
    poster: "/videos/fi-free-radical/poster.jpg",
    captions: "/videos/fi-free-radical/captions.vtt",
    transcript: [
      "我们经常听说抗衰老要抗氧化,那么究竟是什么是抗氧化,我们可以想象我们整个身体就是一台高速运转的机器,其中有成千上万的生化过程每分每秒都在发生,那么这台机器的运转需要能量,能量的供给很多情况下都是氧气和一些其他的分子发生化学反应来释放的,那么这种释放化学反应的过程就会产生一种叫做free radical的结构,或者说是分子,中文的话应该叫做自由基,这种free radical的产生是不可避免的,也就是说我们的身体只要正常运转总会产生free radicals,你就可以大约把它理解为我们身体这台高速运转的机器,运转的过程中会产生很多的火星或者是火花到处乱蹦,为什么free radicals有点像火花或者火星呢,是因为它的破坏能力非常强,它和其他分子接触的时候的话,会一不小心把其他分子给破坏掉,具体它是怎么把别人破坏的呢,这是因为free radicals它获得电子的能力非常强,也就是它氧化别人的能力非常强,如果一个free radical分子跑来跑去,一不小心碰到了其他一个分子就会把其他分子的某个关键部位的电子拿到,那么另外一个分子就失去效力了",
      "free radicals有很多种其中有一种叫超氧自由基,叫做superoxidefree radicals,它的氧化别人的能力更强,你可以把它理解为更大的火花,当然我们的身体很强,它就进化出了很多的系统来定时的不断的清理这些radicals,但是当我们在接受到很多紫外线的照射,睡眠不好 工作压力大,甚至吃得很不健康的情况下,那么我们体内产生free radical的速度,就会比我们清理掉free radical的速度更快,那么这种情况下,这些小火花就会到处乱蹦,把我们身体这台机器一不小心弄坏一些部分",
      "那么第二部分我们来说怎样来解决这种情况呢,其实大自然已经给了我们答案,就是天然的还原剂或者说是抗氧化剂,叫做antioxidants,新鲜的蔬菜水果中含有antioxidants的比例就是最高的,尤其是那种五颜六色颜色非常鲜艳的蔬菜和水果,它们是最好最好的抗氧化剂,antioxidants的来源,其实我们可以想象一下我们的大自然中,那些非常颜色鲜艳的物体或者说生命体,一般都是生命力非常旺盛的,所以说我们就要尽量去吃一些这些颜色非常鲜艳的瓜果蔬菜,让它们的antioxidants对我们的身体内的自由基进行中和,这个过程实际上就像是,你不光依赖于身体体内的这些清掉自由基和超氧自由基的这些系统,你还给它找了一些援军,让这些援军进来以后的话,找到那些free radicals和它们中和,具体的生化过程实际上就是antioxidants这些抗氧化剂,它主动给这些free radicals一个电子,说你不要到处去破坏了,你不要去抢那些蛋白质的电子,我给你一个电子,那这样free radicals它就失去了氧化性,它就不会再到处搞破坏了,那么抗氧化食物非常好的来源,就是新鲜的颜色非常鲜艳的水果和蔬菜",
    ],
    keyPoints: [
      "自由基是身体运转时冒的火花,会抢走别的分子的电子。",
      "紫外线、睡不好、压力大、吃得差时,火花产生得比清理得快。",
      "抗氧化剂主动给自由基一个电子;最好的来源是五颜六色的新鲜蔬果。",
    ],
    platformCaption:
      "都说抗衰老要抗氧化,那到底什么是抗氧化?\n把身体想成一台高速运转的机器。只要它在转,就会冒火花——这些火花就是自由基(free radical)。\n火花为什么坏?它特别会抢电子:碰到哪个分子,就把人家关键部位的电子拿走,那个分子就失效了。超氧自由基(superoxide)是更大的火花。\n身体自带清理系统。但紫外线、睡不好、压力大、吃得不健康的时候,火花产生得比清理得快,到处乱蹦,就把机器一点点弄坏。\n大自然给了答案:抗氧化剂(antioxidants)。它主动给自由基一个电子——别抢蛋白质的了,我给你——火花就安静了。\n来源最好的,就是新鲜的、五颜六色的蔬菜和水果。片里那盘是我今天给女儿做的下午茶:黄瓜、胡萝卜、蓝莓、树莓。\n\n#抗氧化 #自由基 #抗衰老 #健康饮食 #蔬菜水果 #营养",
    platformTags: ["抗氧化", "自由基", "抗衰老", "健康饮食", "蔬菜水果", "营养"],
  },
  {
    slug: "fi-glycogen",
    series: "friends-intelligence",
    sequence: 23,
    title: "你身体里藏着一斤糖,用好了不容易胖",
    titleEn: "There is a pound of sugar stored in your body",
    status: "published",
    publishedAt: "2026-10-07",
    language: "zh-Hans",
    durationSeconds: 201,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "你的体内竟然藏着半公斤糖。肝糖原大约 100 克,是总仓库;肌糖原大约 400 克,散在肌肉里,像一块块小电池。",
    summary: "身体里一直存着大约半公斤糖原:肝糖原约 100 克,是全身的总仓库,饿了分解回葡萄糖供能;肌糖原约 400 克,散在各块肌肉里,就地存、就地用。一碗米饭下肚,葡萄糖进血液后的顺序是先用、再存进肝糖原和肌糖原、存不下的才变脂肪——身体是台古老又精密的机器,最不愿意浪费能量。饭后百步走的道理就在这里:吃完饭动一动,哪怕只是擦擦桌子,肌肉先放掉一点电、再从血里把糖充回来,变脂肪那一步就少发生。马拉松前几天多吃碳水,是同一件事:先把电池充满。示意动画:人形里的半公斤糖、一碗米饭的四道门、肝仓库与肌肉电池、马拉松前充电、仓库满了糖还在来、坐着与走百步。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-glycogen.mp4",
    aspect: "9:16",
    poster: "/videos/fi-glycogen/poster.jpg",
    captions: "/videos/fi-glycogen/captions.vtt",
    transcript: [
      "你的体内竟然藏着半公斤糖,这半公斤糖用好,对我们的抗衰老和健康都非常有效,这半公斤糖就是我们说的肝糖原和肌糖原,肝糖原和肌糖原是我们的身体,暂时存储能量的一种物质,我们吃掉米饭以后,淀粉的链会被逐渐打散,然后变成一个一个的葡萄糖分子,这些葡萄糖分子最后会进入我们的血液,葡萄糖分子进入血液以后,一大部分直接就对我们的身体进行供能,我们走路呀思考啊都会消耗这部分能量,但是现在问题来了,我们身体需要的能量不是那么巧,就正好和我们吃下去的物质所提供的能量是一样的,很多情况下我们吃下去的物质要提供更多的能量,也就是说身体暂时要把一些能量存储起来,那么这个存储的过程是怎么发生的呢,第一步就是身体会把一些糖转化成肝糖原和肌糖原,一个成年人的身体里边大约有100克肝糖原,大约有400克肌糖原如果存储满的话,我们就可以理解为肝糖原就是一个总的仓库,就是这100克肝糖原在我们逐渐饿了的时候的话,会分解又重新变成葡萄糖来释放,为我们全身供能,就有点像一个小电池一样,我们吃饭的时候会有它充能,饿了以后的话它会放能,那400克肌糖原呢就会在体内的肌肉各个位置,就地存储就地运输,当我们逐渐饿了的情况下还需要运动的时候,这些肌糖原就会分解,就近为肌肉提供能量",
      "可能我们也听说过,在跑马拉松比赛之前要多吃一些碳水,提前几天,这个过程就是为了保证我们的肝糖原和肌糖原都充分地充满,所以说现在我们回到刚才说吃下一碗米饭的过程,一部分的糖就进入了肝糖原,一部分的糖进入了肌糖原,那么如果再剩下糖呢,身体就会逐渐开始下一步的存储,就是把它变成脂肪,我们的身体是一台非常古老非常精密的仪器,它最不愿意干的事情就是浪费能量,所以说它会精心地把剩下的每一点能量都尽量地存储起来,那么知道这些有什么用呢,就是说我们一般来说是不想存储太多脂肪的,就是肝糖原肌糖原储满了以后的话,不需要让那么多的糖重新再开启变成脂肪的道路,那么我们就要回到最以前说过的饭后百步走,吃完饭以后动一动,哪怕不走百步,稍微擦擦桌子收拾收拾屋子,这个过程就可以让骨骼肌本身释放一些它已经存储的糖原,那么它在充电的时候的话,就会消耗一些更多的体内的血液中的葡萄糖,那么这样我们最后一步,葡萄糖变成脂肪的过程的概率就会减少,所以说翻译成人话就是我们不那么容易变胖",
    ],
    keyPoints: [
      "肝糖原约 100 克是总仓库,肌糖原约 400 克是肌肉里的小电池。",
      "糖进来先用、再存,存不下的才走最后一步变脂肪。",
      "饭后动一动,让肌肉电池先放电再充电,变脂肪那一步就少发生。",
    ],
    platformCaption: "你身体里一直存着大约半公斤糖——不是血糖,是糖原。\n肝糖原大约 100 克,是全身的总仓库:饿了它就分解回葡萄糖,给大脑和全身供电。\n肌糖原大约 400 克,散在各块肌肉里,就地存、就地用,像一块块小电池。\n一碗米饭下肚,葡萄糖进血液以后的顺序是:先用,再存进肝糖原和肌糖原,存不下的,才走最后一步——变脂肪。\n身体是台古老又精密的机器,最不愿意浪费能量,所以剩下的每一点它都会存起来。\n饭后百步走的道理就在这里:吃完饭动一动,哪怕只是擦擦桌子、收拾收拾屋子,肌肉先放掉一点电,再从血里把糖充回来,变脂肪那一步就少发生。\n翻译成人话:不那么容易变胖。\n马拉松前几天多吃碳水,也是同一件事——先把这 500 克电池充满。\n#肝糖原 #肌糖原 #饭后百步走 #糖原 #血糖 #减脂 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "肝糖原",
      "肌糖原",
      "饭后百步走",
      "糖原",
      "血糖",
      "减脂",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-bdnf",
    series: "friends-intelligence",
    sequence: 24,
    title: "爱运动的人,为什么更聪明",
    titleEn: "Why the friends who exercise are not dumb: BDNF",
    status: "published",
    publishedAt: "2026-10-09",
    language: "zh-Hans",
    durationSeconds: 173,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "你有没有注意到:身边爱运动的朋友,可能不是成绩最好的,但都不笨。肌肉一动,大脑收到信号,开始造一种叫 BDNF 的蛋白质。",
    summary: "肌肉一动会产生乳酸,乳酸穿过血脑屏障进到大脑,刺激大脑造 BDNF(brain-derived neurotrophic factor,脑源性神经营养因子)。BDNF 是大脑的肥料:让神经元长、连接变多,记忆和认知跟着上来。《Spark》(中文版《运动改造大脑》)讲的是美国很多学校让学生上课前先跑圈,运动完再学的学生学习效果明显更好。从进化上也说得通:祖先躲猛兽的时候腿在跑、脑子在算,采果子的时候要判断能不能吃、记住回家的路,几百万年下来,运动的时候就是大脑开机的时候。示意动画:乳酸进大脑、BDNF 肥料与神经元树、Spark 的实验、采果子的路;片尾预告下一条:快肌、慢肌。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-bdnf.mp4",
    aspect: "9:16",
    poster: "/videos/fi-bdnf/poster.jpg",
    captions: "/videos/fi-bdnf/captions.vtt",
    transcript: [
      "你有没有注意到一种现象,你身边比较会运动的朋友都比较聪明,他们可能不是学习成绩最好或者是在公司业绩最突出的人,但是他们都不笨,实际上运动使人变聪明这种现象,科学家早就找出了解释,科学家们发现,人体在运动的时候肌肉会产生乳酸,乳酸通过血液的代谢会通过我们的血脑屏障进入大脑,乳酸进入大脑以后,就会刺激大脑生产一种叫做BDNF的物质,Brain-DerivedNeurotrophic Factor,BDNF有促进我们大脑神经元生长和连接的作用",
      "也就是说我们的身体在运动过程中会给我们的大脑发信号,告诉我们大脑要加强记忆,提高认知因为这就是神经元生长的作用,实际上运动可以使人变聪明,有一本书叫Spark,讲的就是一个美国科学家联合了美国很多很多的学校,去让学生在开始学习之前的话先做运动,应该是围着操场跑很多圈,在监测心率以及各种各样数据的情况下,最后得出的结果就是运动完了之后再学习的学生,学习的效果要明显好于直接去学习的学生,这也就从实验层面进一步验证了运动对提升大脑功能和认知的效果,从进化的角度也有解释,在几百万年的进化之中,我们的身体早就习惯了把运动和大脑,需要高速运转这两件事情结合起来,举个例子来说,我们的祖先在躲避猛兽追捕的时候,身体要拼命地运动,同时他的大脑也要高速地运动,我们要查看地形,我们要计算生存策略,我们要想办法怎样才能摆脱野兽的追捕,同样的道理,我们的祖先在采集果实的时候,在采集作物的时候,他的大脑也是在高速运转的,他要不断地判断这种作物是不是可以安全地食用,同时还要记住回家的路,这样的话他才不会迷路,所以说从进化的角度,我们的身体早就习惯了运动的时候,就是大脑提高认知的时候这种联系",
      "所以说你看到这条视频,就可以把它转发给你身边非常爱运动的朋友,问问他到底他是不是比别人更聪明一点,你也可以把这条视频转发给你身边不那么爱运动的朋友,告诉他你有机会可以稍微地给大脑加油加油",
    ],
    keyPoints: [
      "肌肉一动产生乳酸,乳酸进大脑,大脑开始造 BDNF——大脑的肥料。",
      "运动完再学,学得更好:《Spark》里美国学校的实验。",
      "几百万年的进化把跑和想绑在一起:运动的时候,就是大脑开机的时候。",
    ],
    platformCaption: "你有没有注意到:身边爱运动的朋友,可能不是成绩最好的,但都不笨。\n这不是巧合。肌肉一动,会产生乳酸;乳酸穿过血脑屏障进到大脑,刺激大脑造一种叫 BDNF 的蛋白质(Brain-derived neurotrophic factor,脑源性神经营养因子)。\nBDNF 是大脑的肥料:让神经元长、让连接变多,记忆和认知跟着上来。\n有一本书叫《Spark》(中文版《运动改造大脑》),讲的是美国很多学校让学生上课前先跑圈,结果运动完再学的学生,学习效果明显更好。\n从进化上也说得通:祖先躲猛兽的时候,腿在拼命跑,脑子也在算地形、算路线;采果子的时候,要判断能不能吃,还要记住回家的路。几百万年下来,身体早就习惯了:运动的时候,就是大脑开机的时候。\n所以,转给你身边爱运动的朋友,问问他是不是比别人更聪明一点;也转给不那么爱运动的朋友——给大脑加点油。\n下一条讲快肌和慢肌:跑步和力量训练,练的是同一块肌肉吗?\n#BDNF #运动改造大脑 #运动 #大脑 #记忆力 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "BDNF",
      "运动改造大脑",
      "运动",
      "大脑",
      "记忆力",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-muscle-fibres",
    series: "friends-intelligence",
    sequence: 25,
    title: "天天走一万步,肌肉为什么还是没劲",
    titleEn: "Ten thousand steps a day, so why no strength? Fast and slow muscle fibres",
    status: "published",
    publishedAt: "2026-10-10",
    language: "zh-Hans",
    durationSeconds: 172,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "你身边有没有这样的长辈:每天坚持走一万步,可是从沙发上站起来,还是得用手撑一下。肌肉里有两种纤维,只练到了一种。",
    summary: "肌肉里有两种纤维:慢肌纤维收缩慢但能一直输出,走路、慢跑、游泳靠它;快肌纤维爆发强但很快就累,站起来、提重物、冲刺靠它。不同肌肉的比例也不一样:肱二头肌快肌多,小腿的比目鱼肌慢肌多。每天走一万步的长辈,慢肌练得很好,可站起来这种短时间爆发的动作用的是快肌,没练到,所以吃力,年纪越大越明显。办法:在一万步之外加一点力量训练——徒手深蹲十个,拿一瓶重一点的矿泉水做十个弯举,坚持下去很快有感觉。把这条转给爸妈。片尾预告下一条:腹部脂肪,为什么有科学家叫它「身体内的寄生虫」。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-muscle-fibres.mp4",
    aspect: "9:16",
    poster: "/videos/fi-muscle-fibres/poster.jpg",
    captions: "/videos/fi-muscle-fibres/captions.vtt",
    transcript: [
      "你身边有没有一些长辈,每天坚持走一万步,可是从沙发上站起来还是得用手撑一下,这是因为我们的肌肉里面有两种纤维,快肌纤维和慢肌纤维,今天我们就一次来讲清楚,所谓快慢是指肌肉纤维的收缩速度,慢肌纤维收缩得比较慢,但是它的持续输出能力会比较强,它利用氧气的能力比较强,肌细胞里面的线粒体也比较多,所以说在我们走路慢跑,游泳的时候,慢肌纤维参与的比例就比较高,那么相反的快肌纤维收缩得很快,可以在短时间内爆发性输出,但是它的持续能力比较差,也就是没有办法长时间地输出,所以说我们在做不同运动的时候,快肌纤维和慢肌纤维的参与比例是不一样的,有氧运动的时候就是慢肌纤维参与的多,无氧运动的时候就是快肌纤维参与的多",
      "其实我们身体不同的肌肉,慢肌纤维和快肌纤维的比例也是不一样的,比如说我们的肱二头肌,它经常参与的话是一些力量型的输出,那么肱二头肌中它的快肌纤维的比例就会多一些,那么相反的我们小腿外侧这条肌肉soleus,应该叫比目鱼肌,因为它经常参与走跑这种运动,所以它的慢肌纤维的比例就很多,所以说回到我们那些每天坚持走一万步的长辈,他们的慢肌纤维就得到了充分的锻炼,所以他们持续输出的能力很强,但是遇到这种短时间需要爆发性输出的动作,比如说站起来比如说提重物,这些动作的话他们的快肌纤维就没有得到充分的锻炼,所以就会比较吃力,这一点在年长的人身上会尤其明显",
      "所以说如果我们可以在,每天走一万步有氧运动的基础上,加上一些阻抗或者力量训练,那么就会使我们的健康水平很快地得到一个提高,最简单的比如做一些徒手的深蹲,做一些非常简单的负重的弯举,拿一个稍微重一点的矿泉水瓶,做几次这些弯举,只要坚持的话会有很快的效果,所以说希望我们这些每天可以走一万步的长辈,可以看到这条视频,在有氧的基础上加上一点力量和阻抗训练,就可以使健康水平很快地得到提高",
      "下期我们来讲腹部脂肪到底是怎么回事,以及为什么会有一些科学家把它叫做身体内的寄生虫",
    ],
    keyPoints: [
      "慢肌纤维:走路、慢跑、游泳;快肌纤维:站起来、提重物、冲刺。",
      "天天走一万步练的是慢肌,站起来用的是快肌,没练到所以吃力。",
      "一万步之外加一点力量训练:徒手深蹲十个,矿泉水瓶弯举十个。",
    ],
    platformCaption: "你身边有没有这样的长辈:每天坚持走一万步,可是从沙发上站起来,还是得用手撑一下。\n这不是老了没办法,是肌肉里的两种纤维,只练到了一种。\n慢肌纤维:收缩慢,但能一直输出,走路、慢跑、游泳靠它。\n快肌纤维:爆发强,但很快就累,站起来、提重物、冲刺靠它。\n每天走一万步,慢肌练得很好;可站起来这种短时间爆发的动作用的是快肌,它没练到,所以吃力。年纪越大,这一点越明显。\n办法很简单:在一万步之外,加一点力量训练。徒手深蹲十个,拿一瓶重一点的矿泉水做十个弯举,坚持下去,很快就有感觉。\n把这条转给爸妈吧,陪他们一起练。\n下一条讲腹部脂肪:为什么有科学家叫它「身体内的寄生虫」。\n#肌肉 #力量训练 #长辈健康 #爸妈 #走路 #深蹲 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "肌肉",
      "力量训练",
      "长辈健康",
      "爸妈",
      "走路",
      "深蹲",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-belly-fat",
    series: "friends-intelligence",
    sequence: 26,
    title: "肚子上的肉,是寄生虫?",
    titleEn: "Is belly fat a parasite? Leptin, ghrelin and the one extra bite",
    status: "published",
    publishedAt: "2026-10-12",
    language: "zh-Hans",
    durationSeconds: 213,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "科学家竟然把腹部脂肪比喻为寄生虫。它分泌的东西会拧一下下丘脑的两个旋钮:饱得慢半拍,饿得快半拍。",
    summary: "《Metabolical》(Robert Lustig)说腹部脂肪像寄生虫一样会控制我们的行为。身体靠两种激素管食欲:饥饿素(ghrelin)上来就饿,瘦素(leptin)上来就饱。腹部脂肪里的免疫细胞分泌炎症因子,让下丘脑对瘦素慢半拍、对饥饿素快半拍——吃饱了还想再来一口,有点饿就想去吃;多出来的那口变成脂肪又存回肚子上,它让你吃、你吃的养它,一个闭环。用法:想吃零食时低头看一眼小肚子,告诉自己是它在说话,我没那么饿,手缩回来。示意动画:趴在肚子上的小虫子、两种激素、拧旋钮、闭环;片尾预告下一条:快碳、慢碳。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-belly-fat.mp4",
    aspect: "9:16",
    poster: "/videos/fi-belly-fat/poster.jpg",
    captions: "/videos/fi-belly-fat/captions.vtt",
    transcript: [
      "科学家们竟然把腹部脂肪比喻为寄生虫,这也太恶心了吧,在《Metabolical》这本书,他的作者就真的说腹部脂肪实际上是像寄生虫一样会控制我们的行为,让我们吃更多的食物,这究竟是怎么回事,我们一起来看一下,我们的身体主要通过两种激素来调节食欲,一种叫 leptin就是瘦素,另一种叫做ghrelin,就是饥饿素,当我们感到饥饿的时候,我们的身体就会分泌更多的ghrelin,也就是饥饿素,那么下丘脑感受到饥饿素的浓度变化,浓度提高的时候,就会感觉到饿,那么我们自然而然地就会去找吃的,相反的当我们吃饱了以后,我们的血糖浓度会升高,脂肪细胞会感受到这种血糖浓度的升高,就会分泌更多的leptin,也就是瘦素,那么我们下丘脑也会感受到瘦素浓度的增加,就会让我们产生吃饱了的感觉,我们就会停止进食",
      "那么腹部脂肪就会微妙地参与这两种激素的代谢过程,具体来说腹部脂肪有很多免疫细胞,这些免疫细胞在活动的时候会产生很多的抗炎因子,抗炎因子本身是有好处的,但是它有一个副作用,就是它会轻微地干涉下丘脑对leptin和ghrelin,就是瘦素和饥饿素的敏感度,而且这种干扰恰好会让我们吃更多的东西,这些抗炎因子会让我们的下丘脑对leptin的敏感度稍微降低一点点,也就是当我们吃饱了以后,我们不会那么快地感觉到自己已经饱了,还会让我们对下丘脑对饥饿素的敏感度稍微提高一点点,也就是说让我们饿的时候会更快地感觉到饿,那么这两个干扰一起就会造成一个结果,就是会让我们更容易吃更多的东西,稍微有点饿的时候就愿意去吃,吃饱了以后还会再多吃一口,那么为什么说这种行为会像寄生虫一样呢,这是因为很多寄生虫它都会分泌一些化学物质来干扰宿主的行为,让宿主去吃更多的东西从而为它提供能量,那么从这个角度讲,我们的腹部脂肪实际上真的是释放了一些化学物质,去干扰我们脑中下丘脑接受的化学信号,让我们吃更多的东西,我们吃更多的食物,最终结果会有一部分食物转化成脂肪,最终存储在腹部,那么这个闭环好像还真的有点像寄生虫,听起来有点恶心,那么知道这个恶心的事实到底有什么用呢,可能更多的是心理学上的作用,也就是说下次如果你在减肥的时候突然想吃零食,那么你可以看一看自己的小肚子说,嗯 其实这就是腹部脂肪在给我发信号,想干扰我下丘脑的活动,让我去吃一些东西,其实我还并没有那么饿,说不定你就可以缩回你准备去拿零食的手,从而减肥成功",
      "下一期我们讲快碳 慢碳复杂碳水,slow carbs · fast carbscomplex carbs,以及纤维素它们之间到底是什么关系,为什么碳水还有快和慢之分,喜欢的话点个关注,就不会错过",
    ],
    keyPoints: [
      "饥饿素上来就饿,瘦素上来就饱;腹部脂肪的炎症因子把两个旋钮各拧一格。",
      "吃饱了再多吃一口、有点饿就去吃:多出来的那口又存回肚子上,像寄生虫的闭环。",
      "想吃零食时看一眼小肚子:是它在说话,我没那么饿。",
    ],
    platformCaption: "科学家把腹部脂肪比喻成寄生虫,听起来有点恶心,但道理是真的。\n身体靠两种激素管食欲:饥饿素(ghrelin)上来你就饿,瘦素(leptin)上来你就饱。\n腹部脂肪里有很多免疫细胞,它们分泌的炎症因子会轻轻拧一下下丘脑的两个旋钮:对瘦素慢半拍,对饥饿素快半拍。\n结果就是:吃饱了还想再来一口,有点饿就想去吃。多出来的那口,变成脂肪,又存回肚子上——它让你吃,你吃的养它,像不像寄生虫?\n知道这个有什么用?下次减肥的时候突然想吃零食,低头看一眼小肚子:是它在给我发信号,我其实没那么饿。手就缩回来了。\n下一条讲快碳、慢碳:碳水为什么还分快和慢。\n#腹部脂肪 #减肥 #瘦素 #饥饿素 #食欲 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "腹部脂肪",
      "减肥",
      "瘦素",
      "饥饿素",
      "食欲",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-carbs-five-words",
    series: "friends-intelligence",
    sequence: 27,
    title: "碳水的 5 个名词,一次分清",
    titleEn: "Carbohydrates, five words at once: simple, complex, refined, fast, slow",
    status: "published",
    publishedAt: "2026-10-13",
    language: "zh-Hans",
    durationSeconds: 320,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "碳水化合物怎么有那么多名词?快碳、慢碳、精制碳水、简单碳水、复杂碳水,一次分清。",
    summary: "简单碳水是 1–2 个糖分子,吸收最快;复杂碳水是糖分子连成链(淀粉);精制碳水是加工时去掉了麸质和纤维,好吃也吸收快;快碳吸收快、血糖冲高,简单碳水和精制碳水大多是快碳;慢碳有纤维素挡着,吸收慢、血糖稳。一条原则:吸收越慢的碳水越好。消化道像一个水池:快碳是通畅的下水管,慢碳里的纤维素吸水成凝胶,把管道堵一点点,糖慢慢流。主食换成蒸土豆、红薯、玉米、藜麦、燕麦。每个名词第一次出现就弹一张名词卡,片尾一张五行总表。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-carbs-five-words.mp4",
    aspect: "9:16",
    poster: "/videos/fi-carbs-five-words/poster.jpg",
    captions: "/videos/fi-carbs-five-words/captions.vtt",
    transcript: [
      "碳水化合物怎么有那么多种,快碳水 慢碳水 精制碳水,简单碳水,复杂碳水 到底是怎么回事,我们今天就一次把它讲清楚,所谓简单碳水和复杂碳水是指它的分子结构,简单碳水一般都是由一个糖分子或者两个糖分子来组成的,也就是所谓的单糖或者是二糖,最简单的葡萄糖就是单糖,这些都是相对简单的结构,我们身体吸收的也最快,那复杂碳水就会有很多很多的糖分子组成,比如说最常见的淀粉,我们可能听说过直链淀粉和支链淀粉,所谓的链就是由一个一个一个的糖分子,由化学键联系起来,那么它就是一个链,那这种结构当然就要比简单碳水更加复杂一些,所以叫复杂碳水",
      "那么精制碳水是怎么回事呢,精制是指加工的过程,有很多碳水化合物,它的天然状态口感不是很好,比如说我们的粗制面粉中间就含有很多的麸质,还有很多的纤维素,这些麸质和纤维素会影响最终食品的口感,所以说我们就会用一些加工的过程把这些麸质和纤维素去掉,最后加工出来的面包蛋糕就会口感非常好,那面包和蛋糕就是精制碳水,那么快碳和慢碳又是怎么回事呢,所谓快和慢是指吸收的快慢",
      "吃下去以后,马上就可以把它转化成血糖为身体供能,那么简单碳水我们刚才说的分子结构比较简单,一般都是快碳,慢碳就是指身体会吸收得比较慢,一般来说是因为碳水中含有很多纤维素或者其他的物质,阻止了身体非常快地吸收,那么它就是慢碳水,那么说了这么多种碳水化合物,到底哪种碳水化合物最好呢,我们可以记住一点,就是身体吸收越慢的碳水化合物,反而是越好的碳水化合物,因为维持我们身体的健康一个总的原则,就是尽量让血糖处于一个稳定的状态,我们不想让血糖忽高忽低,因为忽高忽低的血糖,就会增加我们患糖尿病的风险,也会增加我们胰岛素抵抗的风险,甚至会增加我们认知衰退的风险,有时候也会造成我们心情不好,所以说为了不让我们的血糖忽高忽低,我们就希望我们吃下去的碳水化合物,进入血液变成葡萄糖的过程要慢一些,这个过程越慢我们的身体就越有机会来反应,就越不会造成血糖忽高忽低,其实我们可以用一个mental model,用一个脑图来解释这种现象,我们就可以想象我们的整个消化道是一个水池,那么水池的下水端就是把我们吃进去的食物,变成葡萄糖进入身体的过程",
      "那么如果我们吃的是快碳水 简单碳水,精制碳水的话下水端的这个管道就非常地通畅,这些碳水化合物就会飞快地通过我们的小肠壁进入血液系统,变成葡萄糖让我们的血糖会有一个spike,会有一个突然的提高,这是我们不想看到的,那么相反的慢碳水就会延缓这个过程,比如说慢碳水中就会有很多很多的纤维素,纤维素在吸水以后的话会形成一种凝胶样的物质,大约就相当于把我们这个下水管道堵了一些,这个堵是一个很好的现象,因为它不是把它完全堵住,而是由一些可以吸收的物质慢慢慢慢地往下走,大约就可以把它理解为小肠壁上有一层黏黏的东西,这些东西阻止了碳水化合物一下进入血液,当然最终这些碳水化合物还是会进入我们的血液被我们所利用,那么慢碳水慢慢慢慢进入我们身体的这种过程,下水道稍微堵一点点这种过程,就达到了一个我们想要的结果,就是血糖不会忽高忽低",
      "那么什么是慢碳水呢,其实很简单就是天然的没有经过重度加工的碳水化合物,淀粉就是很好的慢碳水,最简单的比如说蒸煮的土豆,红薯 燕麦 藜麦 玉米这些都是非常非常好的慢碳水的来源,所以说如果你吃主食主要是喜欢米饭面条,馒头这些精制的碳水的话,把这些精制的碳水换成蒸土豆,煮土豆 蒸红薯,煮红薯 玉米 藜麦 燕麦,这样的话就可以控制我们血糖的稳定,从而使我们的健康水平得到提高",
      "下一条我们看一看我们细菌,肠道菌群最喜欢的食物纤维素,到底是怎么回事,为什么纤维素不能被我们人体利用,却是我们人体所必须的营养元素之一,它和维生素之间的关系又是怎么回事,和肠道菌群的关系又是怎么回事,喜欢的话可以点个关注,就不会走丢",
    ],
    keyPoints: [
      "简单 / 复杂看分子:1–2 个糖分子,还是一条链。",
      "精制 = 去掉麸质和纤维;快碳 / 慢碳看吸收快慢。",
      "吸收越慢的碳水越好:蒸土豆、红薯、燕麦、玉米、藜麦。",
    ],
    platformCaption: "碳水化合物怎么有那么多名词?快碳、慢碳、精制碳水、简单碳水、复杂碳水——一次分清,收藏这条就够。\n简单碳水:1–2 个糖分子,吸收最快。糖、甜饮料。\n复杂碳水:很多糖分子连成链(淀粉)。米饭、面、土豆、燕麦。\n精制碳水:加工时把麸质和纤维去掉了,好吃,也吸收快。白面包、蛋糕、白米饭、面条。\n快碳:吸收快,血糖一下冲上去。简单碳水和精制碳水大多是快碳。\n慢碳:有纤维素挡着,吸收慢,血糖稳。蒸土豆、红薯、燕麦、玉米、藜麦。\n一条原则:吸收越慢的碳水,越好。血糖忽高忽低,糖尿病、胰岛素抵抗、认知衰退的风险都跟着来。\n把消化道想成一个水池:快碳是通畅的下水管,血糖一个尖峰;慢碳里的纤维素吸水成凝胶,把管道堵一点点,糖慢慢流,血糖就平。\n主食换一换:米饭面条馒头 → 蒸土豆、煮红薯、玉米、藜麦、燕麦。\n下一条讲纤维素和肠道菌群:人体不能利用的东西,为什么是必需的营养。\n#碳水化合物 #快碳慢碳 #精制碳水 #血糖 #减脂 #主食 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "碳水化合物",
      "快碳慢碳",
      "精制碳水",
      "血糖",
      "减脂",
      "主食",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-gut-serotonin",
    series: "friends-intelligence",
    sequence: 28,
    title: "心情说崩就崩,可能是肚子里的细菌在挨饿",
    titleEn: "Mood crashes? Your gut bacteria may be hungry: fibre, bacteria, serotonin",
    status: "published",
    publishedAt: "2026-10-14",
    language: "zh-Hans",
    durationSeconds: 143,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "下午莫名烦躁、心情说崩就崩?有时候不是你的事,是你肚子里的细菌在挨饿。",
    summary: "一个成年人体内有 200–800 克细菌(肠道菌群),它们能消化人体自己消化不了的东西,比如纤维素。纤维素到了大肠,细菌把它发酵,产生能量,顺便产出维生素和血清素;血清素是大脑里让人平静开心的神经递质,科学家很吃惊肠道细菌也会造它。所以想开心,先把肚子里的细菌喂饱:豆类、瓜果、蔬菜、全谷物。示意动画:纤维素进大肠、细菌吃饱、血清素飘到大脑。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-gut-serotonin.mp4",
    aspect: "9:16",
    poster: "/videos/fi-gut-serotonin/poster.jpg",
    captions: "/videos/fi-gut-serotonin/captions.vtt",
    transcript: [
      "为什么只有体内的细菌吃饱了我们才会开心快乐,一个成年人的体内大约有200克到800克的细菌,因为这些细菌的结构非常复杂,所以说一般我们把它称作肠道菌群,肠道菌群也是近些年来非常热门的一个研究领域,这些肠道菌群有一个非常神奇的功能,就是它们可以把人体没有办法直接代谢的营养物质消化掉,同时这些消化的过程又会产生很多对人体有益的物质,我们来看一个例子,比如说纤维素就是人体没有办法直接代谢吸收的一种化学物质,我们吃掉瓜果蔬菜以后,纤维素就会经过胃经过小肠进入大肠,那么纤维素恰恰是肠道菌群非常喜欢的一种营养物质",
      "那么这些细菌就会把纤维素发酵,发酵的过程就会为肠道里的细菌产生能量,但是这个产生能量的过程又会产生很多副产品,其中非常重要的副产品就是一些维生素,还有一些血清素,维生素对人体的好处我们自然不用多讲,是非常有益的,那么血清素也是对人体的开心快乐至关重要的,其实科学家们非常吃惊看到肠道菌群竟然可以产生血清素,因为血清素是人体大脑内的一种神经递质,我们在树林中走来走去感到非常开心快乐平静,就是血清素的结果,那实际上你想一下肠道里的菌群分解了纤维素会产生血清素,血清素又是一种影响我们大脑感受的一种物质,那就是说明肠道里的细菌可以通过它们的代谢过程,让我们感到开心快乐,所以说如果我们想让自己感到开心快乐的话,就要把我们肠道里的细菌喂饱,那么它们喜欢吃纤维素,我们就要多吃一些含有纤维素的食物,比如说豆类 瓜果 蔬菜,可以让我们肚子里的细菌开心,我们也就会随之地健康开心",
    ],
    keyPoints: [
      "肠道菌群吃纤维素,发酵时顺便造出血清素。",
      "血清素是让你平静开心的神经递质,细菌挨饿,心情没底。",
      "喂饱它们:豆类、瓜果、蔬菜、全谷物。",
    ],
    platformCaption: "下午莫名烦躁、心情说崩就崩?有时候不是你的事,是你肚子里的细菌在挨饿。\n\n一个成年人体内有 200–800 克细菌,叫肠道菌群。它们能消化人体自己消化不了的东西,比如纤维素。\n\n纤维素经过胃、小肠,到大肠,正是细菌最爱吃的。细菌把它发酵,产生能量,顺便产出副产品:维生素,还有血清素。\n\n血清素是大脑里的神经递质。你在树林里走一走觉得平静开心,就是血清素在起作用。科学家很吃惊:肠道里的细菌也会造它。\n\n所以想让自己开心,先把肚子里的细菌喂饱:多吃豆类、瓜果、蔬菜、全谷物。细菌开心了,你也跟着开心。\n\n下一条讲:体重一天掉两斤?减肥别着急,掉的未必是脂肪。\n\n#肠道菌群 #血清素 #纤维素 #情绪 #心情 #蔬菜 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "肠道菌群",
      "血清素",
      "纤维素",
      "情绪",
      "心情",
      "蔬菜",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-fries-story",
    series: "friends-intelligence",
    sequence: 29,
    title: "朋友为了补纤维,点了一份薯条",
    titleEn: "My friend ordered fries for the fibre: a dinner story",
    status: "published",
    publishedAt: "2026-10-16",
    language: "zh-Hans",
    durationSeconds: 123,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "那天跟朋友吃饭,我说这顿饭没什么纤维;朋友说:那我赶紧点一份薯条。",
    summary: "一个真实的饭桌故事:朋友为了补纤维点了一份薯条。土豆里确实有膳食纤维(100 克三四克,跟苹果差不多),可一份薯条还带着 15 克油——为了那点纤维吃进一堆脂肪,本末倒置。就像缺抗氧化就去点一个大份草莓蛋糕,吃了三个草莓,蛋糕顺便也吃了。该吃什么还是吃什么,所谓健康食品,健康在哪是有原因的。唯一一张图:苹果 vs 薯条,都是 100 克,纤维一样高,脂肪差 15 克。片尾预告下一条:体重一天掉两斤。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-fries-story.mp4",
    aspect: "9:16",
    poster: "/videos/fi-fries-story/poster.jpg",
    captions: "/videos/fi-fries-story/captions.vtt",
    transcript: [
      "那天我跟朋友吃饭,我们点了点儿不健康的东西,就是汉堡啊炸鸡啊什么之类的,然后我们就说起了,你看这一顿饭里头也没有什么纤维,吃着好像也不太健康,然后我那个朋友就说,我赶紧点一份薯条,我就当时有点纳闷,我说你这个思路比较奇特啊,人家说要吃纤维的话,都是要吃点什么蔬菜啊水果之类的,你得点份薯条是啥思路啊,然后他就跟我说,我记得那个土豆里边,好像膳食纤维很多呀,我一想好像还真是这么回事,土豆里边是不少膳食纤维,但是为什么人们要说补纤维的话,从来没有说多吃几份薯条呢,我仔细一想才明白过来,这个是怎么回事,也跟大家说一下,因为你想薯条它纤维的确是还可以,100克土豆的话里边,还有三四克膳食纤维,可能跟苹果也差不多,但是我们说吃膳食纤维都要说吃个苹果,从来没有人说去点份薯条的,那是因为里面油太多了呀,你就想你吃一个苹果100克,里边有三四克膳食纤维,其他的东西的话,有一点果糖,有一些维生素都很好,但是你要是吃100克薯条里边有三四克纤维,你还吃了15克脂肪啊,这个是问题所以说这是一个本末倒置的关系,所以我就跟这个朋友说,我说你这个行为啊,其实就相当于是说,我最近没有怎么吃维生素,所以说我应该也没有吃一些什么抗氧化的食物,所以说我应该吃点草莓这样吧,我就干脆点一个大份草莓蛋糕,上面有三个草莓,我把三个草莓吃了,顺便再把那蛋糕吃了,这思路不太对 对吧,所以说我们该吃什么东西就还是吃什么东西,所谓的健康食品的话,它一定是有原因的",
    ],
    keyPoints: [
      "100 克土豆三四克膳食纤维,跟苹果差不多——但一份薯条还带 15 克油。",
      "为了一点纤维吃进一堆脂肪,本末倒置;缺抗氧化去吃草莓蛋糕也是同一个思路。",
      "该吃什么还是吃什么,健康食品健康在哪,是有原因的。",
    ],
    platformCaption: "那天跟朋友吃饭,点的都是汉堡炸鸡。\n\n我说这顿饭没什么纤维,不太健康。朋友说:那我赶紧点一份薯条。\n\n我愣了一下:补纤维不都是吃蔬菜水果吗,薯条是什么思路?\n\n他说:土豆里膳食纤维不是挺多的嘛。还真是,100 克土豆有三四克膳食纤维,跟苹果差不多。\n\n那为什么说补纤维都是吃个苹果,没人说点份薯条?因为油太多了。100 克苹果:三四克纤维,一点果糖,一些维生素。100 克薯条:三四克纤维,外加 15 克脂肪。本末倒置。\n\n这就像说:我最近缺抗氧化,得吃点草莓,干脆点个大份草莓蛋糕,上面三个草莓吃了,蛋糕顺便也吃了。思路不对,对吧。\n\n该吃什么还是吃什么。所谓健康食品,健康在哪,是有原因的。\n\n下一条讲:体重一天掉两斤?减肥别着急,掉的未必是脂肪。\n\n#膳食纤维 #薯条 #苹果 #健康饮食 #减脂 #营养智慧 #FriendsIntelligence",
    platformTags: [
      "膳食纤维",
      "薯条",
      "苹果",
      "健康饮食",
      "减脂",
      "营养智慧",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-daily-weighing",
    series: "friends-intelligence",
    sequence: 30,
    title: "别天天称体重,每天的波动都是噪音",
    titleEn: "Stop reading the scale every day: daily swings are noise",
    status: "published",
    publishedAt: "2026-10-17",
    language: "zh-Hans",
    durationSeconds: 161,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "我最近看了不少拍减肥日记的博主,感觉他们都有一个问题:太微操。",
    summary: "每天称体重、每天分析为什么涨了掉了再微调,是典型的过拟合。身体起码有三件事会让体重一天上下 0.5 到 1 公斤,和脂肪无关:吃得咸存水(烧鸡做得咸,是用鸡的价钱卖你水),碳水多了糖原存得满,压力大皮质醇也让身体存水;力量训练和睡眠也有小影响。所以可以每天称,但要看七天平均。",
    summaryEn: "Weighing yourself every day and reacting to each wobble is overfitting. Salt, stored glycogen and stress (plus strength training and sleep) move the scale by 0.5–1 kg a day with no change in fat. Weigh daily if you like, but read the seven-day average.",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-daily-weighing.mp4",
    aspect: "9:16",
    poster: "/videos/fi-daily-weighing/poster.jpg",
    captions: "/videos/fi-daily-weighing/captions.vtt",
    transcript: [
      "我最近看了不少几个在拍自己减肥日记的博主,感觉他们都有一个问题,就是微操太精细,就是每天都在称体重,然后每天在分析自己一天的体重,到底是为什么增加,为什么减少,昨天吃了什么,昨天干了什么,导致了今天的增加,然后再微调这个就是一个典型的过拟合过程,就是你操作得太精细,操作得太具体了,减肥不要每天称体重,或者说你每天都可以称体重,但是你关注的应该是一个七天的平均值,最少七天每一天的波动是没有什么意义的。",
      "那具体为什么每一天波动没有什么意义呢,是因为我们身体起码有三个事情,会让你每天上下波动0.5到1公斤。",
      "第一件事情就是你吃的东西有多咸,因为我们体内每一个细胞有很多,钠钾离子泵,我们就不说具体学术的内容,就是说你体内吃的比较咸的时候的话,钠离子会比较多,那么会有一个储水的功能,你就可以大约理解为你去买烧鸡,为什么有的时候烧鸡会做得非常咸,那是因为非常咸的烧鸡,它会存水存得多一点会比较压秤,所以就是说不法商贩,它把鸡做得非常咸,它实际上用鸡的价格卖给你了水,这对于人体来说也一样,我们吃的非常咸的时候的话,我们会存一些水,所以会重一些。",
      "第二个原因就是我们之前说过的肝糖原肌糖原,我们吃碳水化合物比较多的时候的话,身体会把一部分碳水化合物转变成肝糖原和肌糖原存起来,以备我们以后使用,那么如果我们要是头一天吃了比较多的碳水化合物,像米饭面条这些的话,肝糖原肌糖原存得比较满,那也会造成体重的波动。",
      "第三个的话就是情绪压力,因为我们压力比较大的时候的话,身体有很多激素会共同作用,比如说最典型的皮质醇,Cortisol它就会让我们身体也会有一种存水的功能。",
      "除了这三大原因,还有一些其他的小一些的原因,比如说如果你训练,你举重做杠铃哑铃这些力量训练,那么你的肌肉也会储一些水,甚至你的睡眠也会影响到你体内的体重的分布。",
      "所以说这几项一起加起来的话,就会造成我们体重,在脂肪没有变化的情况下,会有0.5到1公斤的波动,就是一个正常成年人的身体,所以说你每天微操操作体重的话,实际上看的都是噪音,一定要看平均,七天平均rolling forward的体重,那样的话才是真正反映你减肥的成果。",
    ],
    keyPoints: [
      "可以每天称,但要看的是七天平均,单独一天的波动没有意义。",
      "盐、糖原、压力(还有力量训练和睡眠)能让体重一天差 0.5 到 1 公斤,都是水,不是脂肪。",
      "天天盯着秤微调,是在追噪音:典型的过拟合。",
    ],
    platformCaption: "我看了不少拍减肥日记的博主,都有一个问题:太微操。每天称,每天分析为什么涨了掉了,再微调。这是典型的过拟合。\n\n减肥可以每天称,但你要看的是七天平均。单独一天的波动没有意义。\n\n为什么?身体起码有三件事会让你一天上下 0.5–1 公斤,和脂肪无关:\n\n🔸盐。吃得咸,钠多,身体存水。烧鸡做得特别咸,就是让它多存水、压秤,用鸡的价钱卖你水。人也一样。\n\n🔸糖原。头一天碳水吃得多,肝糖原、肌糖原存得满,糖原是带着水存的,秤就重。\n\n🔸压力。压力大的时候皮质醇上来,也让身体存水。\n\n还有小的:力量训练后肌肉储水,睡眠也影响水在体内的分布。\n\n所以每天盯着秤看到的都是噪音。看七天 rolling 平均,那才是你减肥的真成果。",
    platformTags: ["减肥", "体重", "称体重", "水肿", "糖原", "营养智慧", "FriendsIntelligence"],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-bone-density",
    series: "friends-intelligence",
    sequence: 31,
    title: "轻轻磕了一下,竟然骨裂了:举铁练的是骨头",
    titleEn: "A light bump, a hairline fracture: lifting builds bone, not just muscle",
    status: "published",
    publishedAt: "2026-10-21",
    language: "zh-Hans",
    durationSeconds: 313,
    topic: "运动智慧 · Exercise Intelligence",
    hook: "那天跟邻居吃饭,他说肩膀不小心磕了一下,去看医生竟然是骨裂。我随口一句:你该做点力量训练。",
    summary: "邻居轻轻磕了一下肩膀就骨裂,听到「该举铁」更震惊:举铁不是练肌肉吗?骨头是活的,是一家存钙的银行:成骨细胞存款、破骨细胞取款;成年前存大于取,四五十岁后取大于存,骨密度往下走。女性绝经前后雌激素变化大,流失更快,阻抗训练反而更重要。身体是台适应机器,举重量就是告诉骨头「要承压」,成骨细胞被重新唤醒。三样缺一不可:维生素D是钥匙,钙是原料,阻抗训练是信号。深蹲练下肢骨,弯举练上肢骨。osteoporosis = osteo(骨)+ porosis(多孔)。片尾预告下一条:fitness 这个词中文竟然没有。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-bone-density.mp4",
    aspect: "9:16",
    poster: "/videos/fi-bone-density/poster.jpg",
    captions: "/videos/fi-bone-density/captions.vtt",
    transcript: [
      "那天我跟邻居吃饭,他说他肩膀不小心磕了一下,然后就特别疼 就去看了医生,医生说他有一个骨裂,然后他就特别震惊,说我就这么轻轻地碰了一下,怎么可能骨裂了呢,然后我就随口说了一句,我说你应该做一些力量训练,阻抗训练就是举铁,然后他就觉得非常震惊,说我骨裂和举铁有什么关系,举铁不是练肌肉吗,我说不对啊,举铁的话要练骨骼呀,他就觉得不可思议,后来我才明白,举铁不仅可以练肌肉,还可以练骨骼,骨密度这件事情,好像并不是所有人都知道,所以说今天我就跟大家说一下,我们可以把我们的骨头,想象成一个存储钙质的一个器官,我们的骨头是活的,所以说代谢要比肌肉啊 血液啊,毛发啊 要慢很多,但它都是活的细胞,具体来说有两种细胞,有成骨细胞和破骨细胞,成骨细胞就负责不断地,把外边的营养元素,尤其是钙质来合成骨骼,那么破骨细胞呢,就会不断地把,已经形成骨骼的这些钙质来分解,来分散到我们血液,防止我们来缺钙,那么我们在成年之前,成骨细胞的作用,一直是大于破骨细胞的,也就是说我们相当于是,一直往骨骼里边存储钙质,那我们会越长越高,我们的骨骼密度会增加,我们的骨骼 总重量会增加,到达成年以后,我们骨骼的总量趋于稳定,就是两种作用几乎平衡,到了我们四五十岁,甚至五十岁以后,破骨细胞的作用会逐渐强于成骨细胞,也就是我们取款,我们从骨骼中取出钙质的这个速度会增加,这也就是为什么,如果我们不去刻意地锻炼我们的骨骼,我们就会不经意地,让我们的取款的日子来得太早,也就是我们的骨密度会降低,这种骨骼流失实际上对中年或者是四十五十岁的女性,其实尤为明显这是因为女性的雌激素在 menopause,就是绝经期前后会有一个更明显的变化,而男性也有雌激素,只不过是含量比女性低得多,那么雌激素实际上是对骨质的流失,是起到一个非常大的作用的,那也就是说我们的女性的雌激素在变化很大的时候的话,我们会流失更多的钙质,所以这就是为什么相比于男性,女性更加容易患骨质疏松,或者说是更加容易流失更多的骨质,那也就是对于我们女性朋友来说,阻抗训练反而显得更加重要,那么为什么阻抗运动像举杠铃这些,会刺激我们的骨密度增加呢,或者说减缓我们骨密度的流失呢,这是因为人体是一个适应机器,我们得到什么信号,我们的身体就会怎样去适应它,我们举重量就是相当于告诉我们的身体,骨骼要承压,所以说你要变得坚韧,那么我们的成骨细胞就会重新被唤醒,就会把更多的钙质变成我们骨骼的一部分",
      "这个过程中维生素D也会起到很大的作用,所以你可能经常会说维生素D对我们的钙质吸收有作用,我们大约就可以理解为我们吃进去的钙质在血液中循环,维生素D会促进这些钙质吸收变成骨骼,没有维生素D就相当于我们没有这把钥匙,那么不吃含有钙质的东西就相当于我们没有原料,如果要是不做阻抗训练就相当于你有了这把钥匙,但是你却没有给身体一个信号,让他真正把这些原料加工利用起来,那么我们运动举铁这个过程就是我们给身体发了一个信号,说这部分骨骼需要加强,那么你做各种各样不同的阻抗运动举铁运动的时候,实际上就是给身体的各种各样的部位的骨来发信号,比如说你在做深蹲的时候主要是大腿骨小腿骨,femur还有这个 tibia告诉他们说你们要承压,所以说身体就会把钙质往那边堆积,慢慢让那边的骨骼的骨密度加强,相反的我们做弯举的时候就是告诉我们上肢的骨骼需要承压,所以说我们上肢的骨骼就会加强,所以说总结起来就是减少你骨裂骨质疏松,Osteoporosis,其实Osteoporosis这个词很有意思,我这插一句,Osteo就是骨的 骨质的,Porosis就是多孔的,Osteoporosis就是骨质疏松骨头多孔,那么不想让自己增加骨裂的风险,不想让自己有这种Osteoporosis骨质疏松的风险,那么我们就要给骨骼足够的刺激,也就是做一些阻抗性的运动",
    ],
    keyPoints: [
      "骨头是存钙的银行:成骨细胞存款,破骨细胞取款;四五十岁后取款大于存款。",
      "女性绝经前后雌激素变化大,骨质流失更快,阻抗训练反而更重要。",
      "钥匙(维生素D)、原料(钙)、信号(举铁)三样缺一不可;给哪块骨发信号,钙就往哪里堆。",
    ],
    platformCaption: "那天跟邻居吃饭,他说肩膀不小心磕了一下,去看医生,竟然是骨裂。\n\n我随口说了一句:你该做点力量训练,就是举铁。他更震惊了:骨裂跟举铁有什么关系?举铁不是练肌肉吗?\n\n不对。举铁不仅练肌肉,还练骨头。骨密度这件事,好像并不是所有人都知道。\n\n你可以把骨头想象成一个存钙的银行。骨头是活的,里面有两种细胞:成骨细胞负责存款,把钙合成骨骼;破骨细胞负责取款,把钙分解回血液。\n\n成年之前,存款大于取款,所以我们越长越高、骨头越来越密。成年后两边几乎平衡。到了四五十岁,取款开始大于存款,骨密度就往下走。\n\n女性尤其明显:雌激素对减缓骨质流失作用很大,绝经前后雌激素变化剧烈,流失就更快。所以对女性朋友来说,阻抗训练反而更重要。\n\n为什么举铁能让骨头变密?因为人体是一台适应机器。你举重量,就是告诉身体:这块骨头要承压,得变坚韧。成骨细胞被重新唤醒,把更多钙变成骨头。\n\n三样东西缺一不可:维生素D是钥匙,钙是原料,阻抗训练是信号。有钥匙有原料,没有信号,身体不会把原料加工起来。\n\n深蹲练的是大腿骨小腿骨,弯举练的是上肢的骨。你给哪块骨发信号,钙就往哪里堆。\n\n骨质疏松的英文 osteoporosis 很有意思:osteo 是骨,porosis 是多孔。不想让骨头变成多孔的,就得给它足够的刺激。\n\n#骨密度 #骨质疏松 #举铁 #力量训练 #雌激素 #维生素D #中年健康 #女性健康 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "骨密度",
      "骨质疏松",
      "举铁",
      "力量训练",
      "雌激素",
      "维生素D",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-fitness-word",
    series: "friends-intelligence",
    sequence: 32,
    title: "fitness 这个词,中文竟然没有",
    titleEn: "There is no Chinese word for fitness, and that changes how people train",
    status: "published",
    publishedAt: "2026-10-22",
    language: "zh-Hans",
    durationSeconds: 304,
    topic: "运动智慧 · Exercise Intelligence",
    hook: "朋友让我别中英文混着说。我想了半天:fitness 这个词,中文到底怎么说?",
    summary: "朋友说别中英文混着说,我卡住了:fitness 中文怎么讲?体能偏耐力,健身是个动词还偏举铁,「综合身体素质」是四个词拼的。后来查到运动科学里的专有名词:体适能。较这个真,是因为语言影响思维:一种语言里没有某个词,说这种语言的人可能连这个概念都没有(非洲有的语言蓝绿同一个词)。中文没有 fitness,所以大家一说运动就只说一个方面:力量、耐力、柔韧、灵活度、爆发力。身体是个五边形战士,不是一个角长就强。肌肉很大的人两手在背后摸不到一起,跑得很好的人做不了标准硬拉,而捡重物、抱孩子、抬桌子全是硬拉的底子。跑得再快也不能说 fitness 高,要提的是综合身体素质。片尾预告下一条:澳大利亚三个成年人里两个得的病。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-fitness-word.mp4",
    aspect: "9:16",
    poster: "/videos/fi-fitness-word/poster.jpg",
    captions: "/videos/fi-fitness-word/captions.vtt",
    transcript: [
      "那天我跟一个朋友聊天,就说到了普通人的运动训练,我就说我认识谁谁谁,他的fitness level非常不错,然后他就说你看你又是中英文混着说,你要说中文就说中文,说英语就英语,我就说好好好,然后我就卡住了,我就想不到这个fitness level还不错,这个词怎么翻译成中文,一说我就想fitness这个词中文对应的词到底是什么,我发现这好像还真是一个问题,中文里边好像还没有fitness这个词直接对应的一个词,我们来看这个词,最典型的比如说体能,体能对应着fitness,但是体能我们第一反应应该更指的是有氧的能力,好像就是说endurance,就是我们跑步跑得远不远,我们游泳游得远不远,我们进行很长一段时间运动以后会不会感到累,这好像是体能,所以说体能这个词pass,那么下一个词可能比较靠近的是健身,说他的健身水平很高,但是首先健身它有一个动词的形容在里面,就是我去健我的身体,好像是一个动作,这和fitness这种纯粹的名词又不太一样,而且健身给人第一反应好像是跟阻抗训练更相关,就是这个人健身,你第一反应是他会举铁,而不会是觉得他既跑步又举铁又去做power training之类的,所以说这个词好像也不太对,那么最合适的词我想应该叫做身体综合素质,就是说英文中对应的fitness很强,说这人fitness level很高,可能是他既能跑又能跳又能游泳,然后又有阻抗 就是力量又强,同时爆发力又强,同时柔韧性又好,同时各种的mobility,关节的活动度又很大,那么对于这种情况,我们会说这个人的综合身体素质非常好,但是这个问题就在于综合身体素质不是一个词,它是一个好几个词在一起,这就觉得非常奇怪,后来我就专门查了一下,我说中文里边,后来查出来还真有一个词,好像叫做体适能,体适能应该是一个体育专业的专有名词,我不知道正在看这条视频里,有没有读运动科学的人,体适能应该是不是你们专业里边专业的一个词,描述一个人的综合身体水平,那么说了这些到底有什么意思呢,我们知道 语言是会影响一个人的思维模型的,如果一个单词 如果一种语言中没有某一个单词,那么可能在这种语言为母语的整个人群中,这个概念都不存在,其实最典型的 我知道好像在非洲的某些语言中,某两种颜色它是同一个单词,那么这两个单词慢慢就会把,整个说那种语言的人的世界,都会变成这两种颜色是一种颜色,就是他眼睛看见的是不一样的颜色,但是他会感觉是同一种颜色,当然这是一个题外话,回到这个fitness这个level,我们要意识到中文中没有fitness这个概念,所以人们在说运动的时候的话,会不自然而然地说运动的某一个subset,就是运动的某一个方面,比如说我们去练力量,我们去练我们的耐力,练我们的柔韧性,练我们的身体的灵活度,练我们的爆发力,但是很少有人说这五个事情其实是一个事情,就是我们身体的综合素质是由你这五个事情,五边形战士来决定的,而不是说我某一个非常好,那就证明我的身体非常强大了,就个最简单的例子,你去健身房看很多有肌肉练的非常大的人,当然他们很厉害,我可能一辈子也练了那么大的肌肉,但是你让他们两个手这样从后边背到手,背到自己的这个两个手摸到自己的这块,他可能做不到 那就是肩胛骨的mobility有问题,可能是手的这个内回旋往后摆,整个这一个肩关节的活动度是受影响的,这是非常有问题的,你问一些平时非常喜欢跑步的人,这很好 我可能一辈子也跑不下全马,我可能也跑不下半马,但是你问他跑步非常非常强的人,就是你让那些跑步非常非常标准的人,用一个不会伤害自己肌肉颈椎,肌肉腰椎和颈椎这种这种动作,做一个标准硬拉,他可能做不了 那这有什么问题,就是你生活中有很多动作,其实是以硬拉为基础的,比如说你从地上捡起重物,比如说甚至你抱孩子,甚至你说你抬一下桌子什么,如果你要是没有这种基本的一个动作的form,没有一个基本的力量的支持的话,就是你生活中做很多动作,尤其是年长以后的话是容易受伤的,所以说你跑得再快,我们也不能说你的fitness level很高,所以说我拍这条视频就是让大家知道,我们要提高我们的综合身体素质,才可以让我们更健康更fit,而不是说只是提高其中的某一个方面",
    ],
    keyPoints: [
      "体能偏耐力、健身偏举铁、综合身体素质是四个词;专业译法是「体适能」。",
      "语言影响思维:没有那个词,说这种语言的人可能没有那个概念。",
      "身体是五边形战士(力量 · 耐力 · 柔韧 · 灵活度 · 爆发力),不是一个角长就强。",
    ],
    platformCaption: "那天跟朋友聊天,我说我认识一个人,fitness level 非常不错。朋友说:你又中英文混着说,要说中文就说中文。\n\n我就卡住了。fitness 这个词,中文到底怎么说?\n\n体能?体能第一反应是有氧、耐力,跑得远不远、游得远不远。pass。\n\n健身?健身是个动词,而且第一反应是举铁,不是又跑又跳又举铁。pass。\n\n最接近的是「综合身体素质」,可它不是一个词,是好几个词拼在一起。后来查了,运动科学里有个专有名词:体适能,physical fitness。\n\n为什么要较这个真?因为语言会影响思维。一种语言里没有某个词,说这种语言的人,可能连这个概念都没有。非洲有的语言蓝和绿是同一个词,眼睛看见的是两种颜色,脑子里感觉是一种。\n\n中文里没有 fitness,所以我们一说运动,就只说某一个方面:练力量、练耐力、练柔韧、练灵活度、练爆发力。很少有人说,这五件事其实是一件事。你的身体是个五边形战士,不是某一个角特别长就强大了。\n\n健身房里肌肉练得很大的人,让他两只手从后背摸到一起,可能做不到——肩关节活动度出了问题。跑得很好的人,让他做一个不伤腰椎颈椎的标准硬拉,可能做不了。而生活里捡重物、抱孩子、抬桌子,全是硬拉的底子,年纪大了就容易受伤。\n\n所以跑得再快,也不能说 fitness level 很高。我们要提的,是综合身体素质。\n\n#fitness #体适能 #综合身体素质 #力量训练 #柔韧性 #关节活动度 #硬拉 #中年健康 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "fitness",
      "体适能",
      "综合身体素质",
      "力量训练",
      "柔韧性",
      "关节活动度",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-obesity-disease",
    series: "friends-intelligence",
    sequence: 33,
    title: "澳大利亚三个成年人,两个患着同一种慢性病",
    titleEn: "Two in three Australian adults have the same chronic disease, and most people do not call it one",
    status: "published",
    publishedAt: "2026-10-23",
    language: "zh-Hans",
    durationSeconds: 288,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "商场洗手间墙上的一张告示,引用 WHO 的数据:每三个成年人里有两个,超重或肥胖。",
    summary: "商场洗手间墙上一张告示引用 WHO 的数据:澳大利亚每三个成年人里两个超重或肥胖。很多人不把超重和肥胖当病,当成一种不方便;其实它本身就是慢性病。拿高血压对比:第一阶段都没症状;第二阶段高血压吃药复查改生活方式,肥胖做计划看减重代谢医生改生活方式;第三阶段高血压伤眼睛心血管心脏,肥胖带来胰岛素抵抗、糖尿病、关节、激素、经期、加速衰老。三个阶段一一对应,为什么高血压算病肥胖就不算?最直观的自查是腰围:男 90 厘米、女 85 厘米以下基本可以,以上开始小心(中国标准);真关心就算 BMI、查表。正视它,管理它。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-obesity-disease.mp4",
    aspect: "9:16",
    poster: "/videos/fi-obesity-disease/poster.jpg",
    captions: "/videos/fi-obesity-disease/captions.vtt",
    transcript: [
      "如果我要跟你说,在澳大利亚每三个成年人里头就有两个人患着同样的一种慢性疾病,你可能不相信 但是这个不是我说的,这是那天我在逛商场去洗手间的时候,墙上挂着一个告示,或者说是一条广告,上面引用的WHO世界卫生组织的数据来说明,也就是说的确在澳大利亚每三个成年人中就有两个人患着同一种慢性疾病,你可能已经猜到了,这个就是超重和肥胖",
      "其实我们想一下,很多人不把超重和肥胖当作一种疾病来对待,我们把超重和肥胖当作一种inconvenience,就是不方便,那我们会认为如果超重或者肥胖,那么我们得其他某些慢性病的概率会增加,但是超重和肥胖本身不是病,其实这种想法是错误的,超重和肥胖本身就是一种慢性病,这个听起来不好听 但是是真的,我以前就100公斤,我现在大约不到80公斤,可能轻了40斤左右,所以说我是深刻地知道超重和肥胖具体是怎样困扰一个人的,它真的就是一种慢性病,我们想一下最简单的例子的话,就是把超重和肥胖和高血压对比,高血压我们都认为的确是一种病,没有人认为说高血压只是生活不太方便,我们只要控制好以后的话,它不算一种疾病,不会有人这么说,高血压肯定是一种疾病,那么肥胖也是 它和高血压几乎可以完全对应起来,首先我们看,在早期的时候,在不很明显,不很严重的时候的话,几乎没有什么症状 对吧,我胖一点,无所谓 我上楼可以,我走路可以 没问题,高血压也一样,高血压早期的时候的话,除了医生对你说,你血压有点高 要注意,你的眼睛也没有事,你的心血管都没有问题,但是高血压人们就会注意开始吃药,控制 复查 监测,肥胖也是一样的,我们就需要把它当做一个慢性病来处理,那么后面来看 高血压逐渐到了一定程度以后的话,可能对我们造成一些困扰,所以说我们要做不同阶段的处理,比如说我们要去看医生,我们要吃降压药,我们要改变生活方式,改变饮食方式 肥胖也是,我们要开始做一些plan,要manage我们自己的生活方式,要改变我们的生活方式,我们需要看一些减重代谢的医生,要去做一些计划,让我们的体重降下来,那么到了第三个阶段,就是你血压非常高,或者是肥胖非常严重的时候,那么这时候的话,可能会有一些非常明显的问题,比如说血压高以后,你的眼睛会出问题,或者说你的心血管会出问题,或者说你心脏病的机会非常高,肥胖呢 就会可能导致你胰岛素抵抗,导致你糖尿病病发,可能导致你生活不便,搁着你关节的问题,导致你的加速地衰老,导致你的一系列激素的代谢的问题,可能对女生的经期的干扰也是非常严重,所以说我们可以把这三个阶段完全对应的看起来,那么为什么我们会认为高血压是一种疾病,肥胖就不是一种疾病呢,这个是不对的 所以说我们就要正视,超重和肥胖真的就是一种慢性疾病,那怎么知道我们到底有没有超重呢,网上有无穷多的算法 对吧,有些人凭感觉,有些人用BMI,有些人用我们的一些身高减去厘米减去100来算,很多很多办法,但是有一个办法会非常直观非常简单,你就记住中国的成年男性,只要你没有一些特殊的情况,比如你怀孕了那当然我们不算,你就看腰围,因为腰围是一个直接反映腹部脂肪的水平的数据,而腹部脂肪几乎就可以直接反映整体人的,肥胖程度,所以你就记住两个数字,如果你是男生 你拿一条软尺量一下,你的腰围如果在90厘米以下,那基本上是可以的,90厘米以上就要开始小心,你已经步入了超重或者是肥胖的范围,如果你是女生这个数字是85,85厘米以下安全,85厘米上开始小心要注意一下,当然这是一个非常粗略非常粗浅的估计,如果你要是真正关心自己的肥胖水平,算一算BMI量一量自己的身高,甚至可以找一些,稍微全面一点的资料,一些表格来看一下",
      "说一千道一万就是我们要重视这个事情,有机会我会跟大家分享一下我的减肥经历",
    ],
    keyPoints: [
      "超重和肥胖本身就是慢性病,不是「不方便」。",
      "和高血压一一对应:早期没症状、中期要管理、晚期出问题。",
      "自查看腰围:男 <90 cm、女 <85 cm(中国标准),粗略但直观。",
    ],
    platformCaption: "如果我跟你说,澳大利亚每三个成年人里就有两个,患着同一种慢性病,你可能不信。\n\n这不是我说的。那天逛商场去洗手间,墙上挂着一张告示,引用 WHO 的数据:每三个成年人里有两个,超重或肥胖。\n\n很多人不把超重和肥胖当病,当成一种不方便:胖了,得别的病的概率会高一点,但它本身不是病。这个想法是错的。超重和肥胖本身就是慢性病。不好听,但是真的。我以前 100 公斤,现在不到 80,我知道它是怎么困扰一个人的。\n\n拿高血压对比就清楚了。没有人说高血压只是「生活不太方便」。\n\n第一阶段:没症状。血压有点高,眼睛心血管都没事;胖一点,上楼走路都行。\n\n第二阶段:高血压开始吃药、复查、改生活方式;肥胖也要做计划、看减重代谢的医生、改生活方式。\n\n第三阶段:血压很高,眼睛、心血管、心脏出问题;肥胖很严重,胰岛素抵抗、糖尿病、关节、激素、经期、加速衰老。\n\n三个阶段一一对应。为什么高血压算病,肥胖就不算?\n\n怎么知道自己超没超重?别凭感觉,记一个最直观的数字:腰围。腰围直接反映腹部脂肪,腹部脂肪几乎直接反映整体肥胖程度。男生 90 厘米以下基本可以,以上开始小心;女生这个数字是 85。怀孕等特殊情况不算。粗略估计,真关心就算 BMI、查表。\n\n说一千道一万:正视它,管理它。\n\n#肥胖 #超重 #慢性病 #腰围 #腹部脂肪 #减肥 #高血压 #健康管理 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "肥胖",
      "超重",
      "慢性病",
      "腰围",
      "腹部脂肪",
      "减肥",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-water-nutrient",
    series: "friends-intelligence",
    sequence: 34,
    title: "蛋白质算到克,最基本的营养却没喝够",
    titleEn: "Protein counted to the gram, and the most basic nutrient left short: water",
    status: "published",
    publishedAt: "2026-10-24",
    language: "zh-Hans",
    durationSeconds: 185,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "很多人蛋白质算到克,补剂一瓶一瓶买,却有一种最基本的营养没喝够:水。",
    summary: "水是营养,因为它干两件事:它是原料(蛋白质、淀粉的水解都要吸收大量水分子),也是载体(体内的小推车,把营养从一个系统运到另一个系统;淋巴液、脑脊液、胃液肠液、血液基本都是水)。水不够,每一趟运输效率都下降。按澳大利亚的标准,成年男性一天 2.6 升,女性 2.1 升;买个大杯子早上灌满一天喝完,随身带着就会不自觉地喝。金标准是看小便的颜色:没颜色或淡黄、没气味就够了;颜色重、发黄、气味大就是没喝够。天热、出汗多、蒸桑拿还要往上调。健康饮食不光要会吃,还要会喝。片尾预告下一条:可溶性纤维。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-water-nutrient.mp4",
    aspect: "9:16",
    poster: "/videos/fi-water-nutrient/poster.jpg",
    captions: "/videos/fi-water-nutrient/captions.vtt",
    transcript: [
      "很多人为了追求健康饮食,把自己的蛋白质摄入精确到克,同时纤维素,维生素这些补剂买了一瓶又一瓶,但是有一种非常基本的营养物质可能却没有吃够,或者说没有喝够 对,这种营养物质就是水,水是一种非常重要的营养物质,是因为它有两方面的功能,这是非常独特的,它既是原料又是载体,它是原料 是因为我们体内的很多生化反应,水都会变成我们身体的一部分,比如说蛋白质的水解这个过程,就会吸收很多很多的水分子,把它打散 最后变成一堆氨基酸,比如说淀粉的水解过程也是类似,也是会吸收很多的水分子,最后变成多糖 单糖,就是葡萄糖,然后供我们身体细胞吸收功能存储,这是水 是作为原料的过程,那么水一个独一无二的过程是它的运输过程,你就可以想象水是一把小推车,把营养物质源源不断地从身体的一个系统运向另外一个系统,比如说我们体内,的淋巴液 脑脊液,肠液 胃液,当然最主要的是血液,它基本的物质都是水,没有水的摄入如果不足够的话,这些运输的过程都会效率下降,那么怎么知道我们有没有喝下足够的水呢,按照澳大利亚的标准,一个成年男性一天应该摄入2.6升的水,一个成年女性这个数字是2.1,那么2.6升和2.1升这些数字可能每天很难计算,一个很有用的方法就是买一个比较大的杯子,你早上把它灌满,一天把它喝完,这样的话你就大约知道自己喝了多少的水,同时有一个大的杯子也是一个好习惯,就是你可以一直把它带在手边,不管你是开车出去,坐在电脑旁边开会,只要身边一直有一个杯子,你可能就会不自然地喝一口,还有一个判断自己有没有喝够足够水的金标准,就是看自己小便的颜色,理想情况下,小便应该是没有颜色或者是淡淡的黄色,同时也没有很强的气味,如果要是你看到自己的小便,颜色比较重 发黄,同时气味比较严重,那你就可以问问自己今天水是不是喝得不够,当然这个2.6升和2.1升也不是绝对的,比如说天很热或者是你刚刚做了很多出汗的运动,或者是蒸桑拿 这些情况下,都要相应地把摄入的水的量再调高一些",
      "所以总的来说,我们追求健康饮食,不光要注意怎么吃,还要注意怎么喝,尤其是对水这种最重要的营养元素而言,下一条 我们看一看可溶性纤维和水也有关,到底对身体有什么作用",
    ],
    keyPoints: [
      "水既是原料(水解反应)又是载体(体内的小推车),不够就运输效率下降。",
      "澳大利亚标准:男 2.6 升、女 2.1 升;大杯子早灌满、一天喝完。",
      "金标准看小便颜色:无色或淡黄、无气味 = 够了。",
    ],
    platformCaption: "很多人为了吃得健康,蛋白质算到克,纤维素、维生素一瓶一瓶地买。但有一种最基本的营养,很可能没吃够,准确说是没喝够:水。\n\n水是营养,因为它干两件事。\n\n第一,它是原料。身体里很多生化反应,水会变成身体的一部分。蛋白质水解成氨基酸、淀粉水解成葡萄糖,都要吸收大量水分子。\n\n第二,它是载体。你可以把水想象成体内的小推车,把营养源源不断地从一个系统运到另一个系统。淋巴液、脑脊液、胃液肠液,最主要的血液,基本物质都是水。水不够,每一趟运输效率都下降。\n\n喝多少算够?按澳大利亚的标准,成年男性一天 2.6 升,女性 2.1 升。\n\n每天算很难,一个好办法:买个大杯子,早上灌满,一天喝完。杯子随身带,开车、开会、坐在电脑前,身边有杯水你就会不自觉地喝一口。\n\n还有一个金标准:看小便的颜色。理想是没颜色或淡淡的黄,也没什么气味。颜色重、发黄、气味大,问问自己今天水是不是没喝够。\n\n天热、出汗多、蒸桑拿,这个数字还要往上调。\n\n追求健康饮食,不光要会吃,还要会喝。\n\n#喝水 #营养 #健康饮食 #喝水量 #减肥 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "喝水",
      "营养",
      "健康饮食",
      "喝水量",
      "减肥",
      "FriendsIntelligence",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-dietary-fibre",
    series: "friends-intelligence",
    sequence: 35,
    title: "点盘芹菜补纤维?你补的可能不是那种",
    titleEn: "Ordering celery for the fibre? That may not be the fibre you need",
    status: "published",
    publishedAt: "2026-10-27",
    language: "zh-Hans",
    durationSeconds: 161,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "朋友为了补膳食纤维点了芹菜,说这么多菜里就芹菜有纤维。他把膳食纤维和眼睛看得见的丝弄混了。",
    summary: "饭桌上朋友为补纤维点芹菜,把「膳食纤维」和肉眼看得见的一根根丝弄混了。膳食纤维有两种:不可溶性的对应芹菜白菜里那种吃完塞牙的丝;可溶性的最典型是苹果里的果胶、豆子里的纤维,遇水变成果冻一样的东西。这层果冻附着在胃壁肠壁上,阻止糖分过快吸收,血糖不会飞快波动;它还是肠道微生物的食物,细菌吃饱了,情绪、免疫、认知都往上走一点。所以补纤维可以吃芹菜白菜,也可以看广一点:苹果、豆类、燕麦。片尾预告下一条:食欲是可以调的。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-dietary-fibre.mp4",
    aspect: "9:16",
    poster: "/videos/fi-dietary-fibre/poster.jpg",
    captions: "/videos/fi-dietary-fibre/captions.vtt",
    transcript: [
      "前两天我又跟朋友吃饭,我们点了一桌子肉,点到最后他就说,咱们点点菜吧补充点膳食纤维,我说好你点啥,他说那就点芹菜吧,你看这么多菜里也就芹菜有纤维,我说那很奇怪为啥只有芹菜里有纤维呢,他就说芹菜里边是那种很多的丝状的一根一根的,那些不就是膳食纤维吗,我才明白过来,他是把膳食纤维这个纤维的概念,和眼睛看得到的这种纤维的丝状的纤维给弄混了,我估计很多小伙伴可能也有同样的疑惑,或者误解 我今天就拍一条来分享一下,实际上我们所说的膳食纤维主要有两种,一种是可溶性的,一种是不可溶性的,soluble non soluble,不可溶性的膳食纤维很多就可以对应到芹菜里那种肉眼看得见,一根一根的,吃完了以后可能还塞牙,我们吃完芹菜吃完白菜以后觉得,成就感满满今天吃了不少,膳食纤维但是还有另外一种就是可溶性的,最典型的就是苹果里的果胶,豆子里的一些膳食纤维都是这一类",
      "我们把可溶性的膳食纤维吃到,体内以后 它们遇到水,会形成一种黏黏的像果冻一样的物质,它实际上是溶解掉的,那么这种果冻一样的物质,很多情况下在消化的过程中,会附着到我们消化道,比如说胃壁肠壁上,这是一个很好的过程,这些附着在消化道上,果冻一样的物质,就可以阻止我们过快地吸收糖分,也就是可以降低,我们血糖,飞快地波动的概率 另外,这些果冻一样的物质也是肠道微生物的食物,它们非常喜欢,那我们之前说过,肠道微生物是影响我们情绪免疫系统认知水平的一个非常重要的区域,也就是说 肠道的微生物它们吃饱了这些果冻一样的物质,它们很开心,我们整体人的健康水平也会提高一些,所以说如果你要想补充膳食纤维,可以去吃那些 塞牙的像嚼草一样的东西,像芹菜白菜这些,但是 也可以看得广一点,吃一些其他的蔬菜水果,比如像苹果呀 豆类呀 燕麦,也是一样很有好处,下一条我们分享一下,食欲是怎么被调节的,很多人认为食欲是一成不变的,有人食欲好,有人食欲差,实际上食欲是可以调节的,不管你是减肥还是增肌,还是单纯的追求健康饮食,这个小技巧都很有用,我们下一条见",
    ],
    keyPoints: [
      "膳食纤维两种:不可溶性(芹菜丝)和可溶性(果胶、豆类、燕麦)。",
      "可溶性纤维遇水成果冻,贴在肠壁上减缓糖吸收,也是肠道菌的饭。",
      "补纤维别只盯着芹菜,看广一点。",
    ],
    platformCaption: "前两天跟朋友吃饭,点了一桌子肉。最后他说:点个菜吧,补点膳食纤维。点什么?芹菜,这么多菜里就芹菜有纤维。\n\n我才明白,他把「膳食纤维」和眼睛看得见的那种一根一根的丝弄混了。估计很多人也有同样的误解。\n\n膳食纤维有两种:可溶性和不可溶性。\n\n不可溶性的,很多就对应芹菜里那种肉眼看得见、吃完塞牙的丝。吃完芹菜白菜觉得成就感满满,补的是这一种。\n\n还有一种是可溶性的,最典型的是苹果里的果胶,豆子里的膳食纤维也属于这类。它们进到身体遇到水,会变成黏黏的、像果冻一样的东西,实际上是溶解掉的。\n\n这层果冻会附着在消化道、胃壁肠壁上,阻止糖分过快地吸收,血糖就不会飞快地波动。\n\n这层果冻还是肠道微生物的食物,它们非常喜欢。之前讲过,肠道微生物影响情绪、免疫、认知。细菌吃饱了,整个人的健康水平都往上走一点。\n\n所以补膳食纤维,可以吃芹菜白菜这些像嚼草一样的,但也可以看广一点:苹果、豆类、燕麦,一样很有好处。\n\n#膳食纤维 #可溶性纤维 #果胶 #燕麦 #肠道菌群 #血糖 #健康饮食 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "膳食纤维",
      "可溶性纤维",
      "果胶",
      "燕麦",
      "肠道菌群",
      "血糖",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-appetite-dial",
    series: "friends-intelligence",
    sequence: 36,
    title: "食欲不是基因定的,是个旋钮,可以拧",
    titleEn: "Appetite is a dial, not a fixed trait: how to turn it down or up",
    status: "published",
    publishedAt: "2026-10-28",
    language: "zh-Hans",
    durationSeconds: 312,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "同事说少吃最难,到晚上总得吃点什么。他把食欲当定值、用意志力硬扛。其实食欲是个可以调的变量。",
    summary: "同事问我怎么瘦的,说少吃最难:晚上看电视总得吃点什么。他以为食欲是基因定的,把意志力当变量去扛;可意志力有限,食欲才是可以调的变量。餐前面包的实验就是例子:五十多位随机食客,上面包的组整顿吃得更多,这叫开胃菜效应。调低食欲(减脂):提高蛋白质比例,同样卡路里饱腹感更强;少吃 empty calories,薯片一大把下去大脑不当它是饭,该饿照饿。调高食欲(增肌、一吃就饱):两顿饭之间加餐,花生酱面包、香蕉、奶昔;吃不下就喝,身体对喝的饱腹感不敏感,打一杯香蕉牛油果奶昔。别把食欲当定值任它宰割。片尾预告下一条:练到肌肉酸痛才算练了吗。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-appetite-dial.mp4",
    aspect: "9:16",
    poster: "/videos/fi-appetite-dial/poster.jpg",
    captions: "/videos/fi-appetite-dial/captions.vtt",
    transcript: [
      "我前一段时间和一个同事聊天,他就说你最近好像瘦了不少,我说是 他说那你咋瘦的,我说无非就是那些少吃多运动那一套,也没有什么魔法,他就说对少吃是最难的,因为他也是稍微胖一点,他就说他经常想少吃一些,但是就觉得食欲特别好,尤其是到晚上的时候,看看电视就总得吃点什么,如果要不吃的话,觉得这一天晚上就过不去,我就说食欲这个东西,你可以有意识地调一调,比如说吃点蛋白,或者是多吃点纤维什么的,你可能就不是那么的饿,他说是吗 食欲调一调,他就说食欲难道不是一个人基因决定的事情吗,有的人食欲好,有的人食欲差,造成的结果就是有人胖有人瘦,那他的做法就是说,把食欲作为一个固定值,然后把自己的意志力作为一个变化值,用自己的意志力来抵抗自己的食欲,我就说你这种想法,其实多多少还有点问题 对吧,意志力是供给是有限,但是我们的食欲也是一个可以调节的变量,其实一个最简单的食欲可调的例子,就是我们去西餐店吃饭,他会给你一个餐前面包,会有几片,可能还蘸一些黄油,蘸一些橄榄油,这个是有原因的就是在餐厅吃饭的时候,就是在餐厅吃饭的时候,叫开胃菜效应,就是你吃完面包以后,因为你肯定是因为你体内的脑油,因为你体内的脱油淀粉没分解,你的消化系统的启动,甚至你大脑对这些食物的期待,你会吃得稍微多一点,这个不是我说的,是有一项研究,50多个随机的去餐厅吃饭的人上开胃面包,餐前上面包和不上面包,然后研究他们总体的卡路里的摄入量,发现上面包的组的确是要多一些,这就是一个非常典型的食欲可调节的一个例子,那具体怎么来有意识地调节我们的食欲呢,我们可以来看一看,一方面来说,如果你在减脂 在增肌,或者说是在减肥这个过程,你是想把食欲稍微调低一点,你不想让自己总是饿,总是吃那么多,然后用自己的意志力去扛,那有几个事情可以做,最简单的就是提高一下,你饮食结构中蛋白质的比例,因为蛋白质同样卡路里的情况,会让我们的饱腹感 就 satiety,会更强一些,也就是说同样的卡路里的饭,同样多的饭,你里边的蛋白质比例增加,会让你的饱腹感增强,也就是说会让你下一顿饭之前,感到饿的那个过程,稍微延后一些,纤维素有类似的作用,所以说如果你要是在,有意识的往自己的食物中,加入一些纤织纤维和蛋白质,你就可以让自己不是那么的饿,不用靠意志力硬扛,另外一个可以做的降低食欲的办法,就是注意别吃那么多所谓的,empty calorie,就是那些能量很高,但是没有什么内容的东西,最典型的就是像薯片那种,又脆又香你吃一大把卡路里数已经很高了,但是你根本就没有觉得自己吃什么东西,大脑也是这么认为,他就觉得根本不把这个当作一顿饭,所以说你到时候该饿的时候还是会觉得饿,实际上背后这些是有生化的原因,比如说 leptin ghrelin 的这些稳定性平衡性,很多情况下都会被薯片这种所谓的empty calorie,搅乱所以说我们一定要注意零食的摄入,就是一种撕开包装直接可以吃,它实际上是在默默地提高你的食欲,刚才我们说了降低食欲的一些办法,那么反过来说提高食欲呢,假如说你正好是一个体型偏瘦,你想增肌 你想变得壮一些,这种过程我们要把自己的食欲提高一点,有些人这个过程会非常痛苦,就觉得稍微一吃就饱了,根本就每天吃不到那么多的碳水或者蛋白质的含量,增肌非常困难,那这时候应该怎么办呢,也有办法,首先你可以加餐,就是你两顿饭之间,午饭晚饭之间还有几个小时,你在中间的时候吃一些东西,加餐的过程不会让我们一下觉得非常非常饱,不会让我们每一顿饭吃很多的压力变大,比如说抹花生酱的面包,或者是一个香蕉或者一些奶昔,只要不是垃圾食品,这些都可以做 还有一个办法,就是你吃不下去的话,你可以喝 对吧就因为我们人体对饮用这个过程,相对于吃的过程,对饱腹感不是那么敏感,最典型的,你说我吃完饭以后,我的卡路里数,看了看这个计算还不到,我还得吃点什么,但是又实在吃不下了,你可以打一杯奶昔,然后一会再喝 对吧,也算是一个加餐 搁把完美,搁个香蕉 甚至搁一个avocado,这些都是非常好的fat 和 carbohydrate 的来源,你把它打成一杯奶昔以后喝掉,那你今天的卡路里可能就够了,但是又不会让自己觉得很胀很难受,所以说回来就是我们不要把自己的食欲当作一个定值,好像没有办法控制它,只能任它宰割,我们是有办法控制它的,下一条我们看一看,普通人运动完了以后,肌肉酸痛到底是不是一个值得追求的目标",
    ],
    keyPoints: [
      "食欲是旋钮不是定值;意志力有限,靠硬扛不行。",
      "调低:蛋白质比例 ↑、纤维 ↑、少吃 empty calories;餐前面包会把食欲调高。",
      "调高:两顿之间加餐,吃不下就喝(奶昔)。",
    ],
    platformCaption: "前段时间一个同事说我瘦了不少,问我怎么瘦的。我说无非少吃多运动,没有魔法。他说少吃最难,到晚上看电视总得吃点什么,不吃这一晚上过不去。\n\n我说食欲这个东西可以有意识地调一调,吃点蛋白、多吃点纤维,就没那么饿。他很惊讶:食欲不是基因决定的吗?有人食欲好有人食欲差,所以有人胖有人瘦。\n\n他的做法是把食欲当成固定值,把意志力当成变量,用意志力扛食欲。问题是意志力是有限的,而食欲其实也是一个可以调的变量。\n\n最简单的例子:西餐厅的餐前面包。有一项研究,对五十多位随机进餐厅的食客,餐前上面包和不上面包,算总摄入。上面包的组整顿吃得更多。消化系统启动、大脑对食物的期待,食欲就被调高了。这叫开胃菜效应。\n\n想把食欲调低(减脂):\n\n一,提高饮食里蛋白质的比例。同样卡路里、同样多的饭,蛋白质多一点,饱腹感更强,下一顿饿得更晚。纤维作用类似。\n\n二,少吃 empty calories。薯片又脆又香,一大把下去卡路里已经很高,但你和大脑都不觉得吃了什么,不当它是一顿饭,该饿照饿。零食撕开就吃,是在默默提高你的食欲。\n\n想把食欲调高(增肌,一吃就饱的人):\n\n一,加餐。两顿饭之间吃点花生酱面包、香蕉、奶昔,不会让每顿饭压力太大。\n\n二,吃不下就喝。身体对「喝」的饱腹感不敏感。吃完饭卡路里还不够又实在吃不下,打一杯香蕉牛油果奶昔喝掉,量够了,也不胀。\n\n别把食欲当定值,任它宰割。它是可以控制的。\n\n#食欲 #减肥 #增肌 #蛋白质 #饱腹感 #零食 #加餐 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "食欲",
      "减肥",
      "增肌",
      "蛋白质",
      "饱腹感",
      "零食",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-soreness",
    series: "friends-intelligence",
    sequence: 37,
    title: "练到瘫三天才算练了?大脑会记住这个痛",
    titleEn: "Training until you cannot move for three days: the brain remembers the pain",
    status: "published",
    publishedAt: "2026-10-29",
    language: "zh-Hans",
    durationSeconds: 237,
    topic: "运动智慧 · Exercise Intelligence",
    hook: "接孩子时跟一帮四十岁上下的爸爸聊健身:去一次练得非常猛,回来瘫几天,过一阵就「最近比较忙」。",
    summary: "四十岁上下的爸爸们开始去健身房,模式都一样:一次练得非常猛,回家瘫几天,再过一阵就不去了。大脑会计算阻力:每次都练到很痛苦,下次去的阻力就非常大,就像早上跑步前衣服袜子鞋找半天,大概率不去了。酸痛是肌肉在修复(微撕裂、炎症因子),修复让肌肉超量恢复变强一点;但变强和酸痛不直接相关,超量恢复不需要酸痛做前提。量掌握得好、有训练感、第二天正常恢复,你也在变强,而且下周还会去。不练到酸很多人内疚,那就看数字:卧推 60 公斤做几周觉得轻了,上 62.5、上 65,这就是变强,中间不需要酸痛参与。专业的看 RPE,小白只要记住:下次还能去,某个数字在涨。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-soreness.mp4",
    aspect: "9:16",
    poster: "/videos/fi-soreness/poster.jpg",
    captions: "/videos/fi-soreness/captions.vtt",
    transcript: [
      "最近我去接孩子上下学,和那些家长一帮我这个年龄的大老爷们,大约也就40岁上下都开始聊这个健身的话题,好多人都是以前也不怎么健身,现在各种原因也开始觉得这个很重要,就开始也去健身房,然后他们就说很多情况下去健身房,都是一次练得非常猛,练完了以后的话,回来要在家里瘫几天,然后过一段时间以后再去一次,回来又瘫几天,过了一段时间我就问他,我说你们现在怎么样还去吗,一般都是说比较忙,最近没有去,我就感觉到这好像是一个pattern,是一个定律一样,其实你想一想你每一次去都练得很猛,练得很难受,回家以后的话,你要在床上瘫几天,那你的大脑就会知道这个事情很痛苦,那你下次去的时候阻力就非常大,对吧 就跟我们早上起来说要去跑步,你如果要是说 衣服这件找不到,袜子那个找不到,鞋那个找不到,找半天最后才出去,那大概率你就不去了,如果你要把这些衣服都放好,那你说不定就能出去跑步,就是我们大脑是会计算阻力的,那么反过来说 你去健身房训练的时候,到底有没有必要,每一次都上那么大量,把自己搞得要在床上瘫几天呢,我认为是没有必要的,这是因为练完了以后,难受在床上瘫几天,肌肉酸痛这个过程,实际上是我们肌肉在,非常努力的在修复的一个过程,因为我们都知道,比如说我们运动完了以后,我们的肌纤维会有一些微撕裂,叫micro tear,微撕裂的过程会释放一些炎症因子,然后它修复的过程中,也会释放一些炎症因子,这些因子会刺激我们,有一些酸痛的感觉,当然因为这些micro tear,这些修复 会让我们的肌肉,有一个叫supercompensation,就是叫超量恢复吧,这个过程那我们就会变得强壮一点,但是变得强壮 或者说supercompensation和酸痛,它不是一个直接相关的事情,就是说你supercompensation,超量恢复的这个过程,并不需要一定有,肌肉酸痛来作为前提条件,也就是你不酸痛也没关系 对吧,就是如果你练这个量掌握得比较好,让你觉得有一些训练感,但是回家以后该干嘛干嘛,第二天正常恢复,那你也其实在变强 也是有用,那么这种情况下,你下一次下周还去,明天还去健身房的概率就会增加,所以说一千道一万,就不要练得那么狠,那么话说回来如果我们要是不练到肌肉酸痛,很多人就会有一种内疚感,或者说质疑感,就是说我到底练了有没有用呢,练完以后好像没什么事,其实你要看什么呢,你要看长期的训练过程中,你的某个数字是不是没有增加,比如说最简单的,你做卧推 作为小白,你刚去的时候 可能40公斤,50公斤 甚至60公斤顶天 对吧,你做卧推的时候 60公斤,这就是一个数字,那么你下周还去,还做60公斤 下周还去,还做60公斤,慢慢慢慢的,你会觉得60公斤,好像变轻了一点 对 那个时候,你就说 我干脆上62.5,对吧 上一点点或者说上65公斤,然后你会发现 我现在做65公斤,跟以前做60公斤,感觉差不多,这就是你变强的过程,中间不需要,肌肉酸痛的参与,其实专业训练的话,所谓这个劳累程度,就是说我练完了以后 有多累,到底是瘫到床上,还是不瘫到床上,有很多非常复杂的理论,比如说RPE 叫Rating of,Perceived Effort,就是每次练完了以后,你可能看到那些,专业的健身大佬,他会记一下 对吧,我做这一组卧推,我的RPE是8,那就是说10是意味着,我一个也做不了了,8的话就大约,我还有两个的余量,就是有很多很多运动理论,作为健身小白的话,只要是下一次,下一周我还可以去,同时我的某个数字在涨,以月为单位,或者是甚至以年为单位,某个数字变化了,那就说明我们在变得更加强壮",
    ],
    keyPoints: [
      "大脑会算阻力:练到瘫三天,下次去的阻力就很大。",
      "变强靠超量恢复,不需要酸痛做前提。",
      "看数字不看酸:下次还能去 + 重量在涨 = 在变强。",
    ],
    platformCaption: "最近接孩子放学,跟一帮四十岁上下的爸爸聊健身。好多人以前不练,现在觉得重要了,开始去健身房。\n\n他们的模式很像:去一次练得非常猛,回来在家瘫几天,过一段时间再去一次,又瘫几天。过一阵我问:还去吗?一般都说最近比较忙。\n\n你想想,每次都练到很难受,回家在床上瘫几天,大脑就记住了:这件事很痛苦。下次再去,阻力就非常大。\n\n就像早上要去跑步,衣服找不到、袜子找不到、鞋找不到,找半天,大概率你就不去了。衣服提前放好,说不定就出去了。大脑是会计算阻力的。\n\n那去健身房有没有必要每次都上那么大的量?我认为没有。\n\n酸痛是肌肉在努力修复:运动后肌纤维有微撕裂,修复过程释放炎症因子,你就酸。修复让肌肉超量恢复,你变强一点。\n\n但变强和酸痛不是直接相关的。超量恢复不需要酸痛作为前提。你不酸也没关系。量掌握得好,有训练感,回家该干嘛干嘛,第二天正常恢复,你也在变强。而且下周还去的概率大很多。\n\n说一千道一万,别练那么狠。\n\n不练到酸,很多人会内疚:到底有没有用?看数字。卧推刚开始 60 公斤顶天,下周还做 60,再下周还做 60,慢慢觉得轻了,上 62.5,再上 65。做 65 跟以前做 60 感觉差不多,这就是你在变强,中间不需要酸痛参与。\n\n专业的会记 RPE,还剩几个的余量。小白不用。你只要知道:下次还能去,某个数字在涨,以月、以年为单位在变,你就在变强。\n\n#健身 #肌肉酸痛 #力量训练 #健身小白 #卧推 #超量恢复 #中年健身 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "健身",
      "肌肉酸痛",
      "力量训练",
      "健身小白",
      "卧推",
      "超量恢复",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-snack-portions",
    series: "friends-intelligence",
    sequence: 38,
    title: "零食别买大包装:第一口 80% 的爽",
    titleEn: "Buy small packs: the first bite carries 80% of the pleasure",
    status: "published",
    publishedAt: "2026-10-31",
    language: "zh-Hans",
    durationSeconds: 261,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "晚上零食停不下来,一吃好几包,一算又是几百卡。用一个经济学原理破这个局:边际效用递减。",
    summary: "朋友聊起晚上零食停不下来、一算又是几百卡上千卡。用经济学的边际效用递减来破局:同一样东西消费越多次,新增的满足感越小。夏天打完球的一罐冰可乐,第一口太爽,第二口没那么爽,第八口第九口喝了跟没喝区别不大;每一口卡路里一样,但一罐可乐 80% 的爽集中在头两口。所以零食别买大包装,买了就拆成小包,饼干用零食袋分装好;晚上想吃就拿一小包,满足的是第一口的感觉,后面那几口就能忍住。四块饼干 100 卡,一块 25 卡,但一块的满足感可能有 80%:用 25% 的卡路里换 80% 的满足。生理学上也说得通:味蕾、消化系统、大脑奖励系统对同一信号的敏感度逐渐降低(麻婆豆腐吃一会儿就没那么辣),这叫感官适应。把卡路里集中在最前面那一口。片尾预告下一条:转战认知与情绪,被裁那天脑子里的「完蛋了」不是事实。这是第一条用 v3 直出流程(真图 + 小Lin说零件库)做的片子。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-snack-portions.mp4",
    aspect: "9:16",
    poster: "/videos/fi-snack-portions/poster.jpg",
    captions: "/videos/fi-snack-portions/captions.vtt",
    transcript: [
      "最近有朋友看见我拍小红书讲那些减肥,健身 控制食欲这些,然后我们见面以后就经常聊,非常经常聊起的一个话题,就是说晚上吃零食停不下来,一吃的话就得吃好几包,然后非得吃好多,最后一看你算算卡路里好像又吃了好几百卡,甚至上千卡 然后觉得这一天减肥又失败了,其实这个还是有一个办法,我们就可以用一个经济学的原理来尝试,来破解晚上吃零食吃太多的局,这个经济学原理就叫做边际效用递减,DiminishingMarginal Utility,边际效用递减就是说,一个人他消费同样的商品很多很多次的时候,他每增加一次消费,他得到的这种满足感,得到的utility,他是下降的 具体什么意思,你比如说你喝可乐 对吧,你夏天非常热 打完球出一身大汗,你拿起一罐冰可乐 打开以后,喝一口 第一口太爽了,第一口简直是让你觉得,这就简直是人生,但是你喝第二口的时候,好像就没有第一口那么爽,第三口的时候也就差不多了,第四口第五口也就那么回事了,基本上就无所谓了 对吧,第八口第九口,你喝了没喝都可能区别不大,你每一口摄入的卡路里是一样的,假如说你口数喝得多少差不多,但是你最爽的那一下,你整个一罐可乐,80%的那个爽,那个utility,可能是集中在第一口第二口,这就是一个边际效用递减的过程,所以说我们就可以把这种原理应用在晚上吃零食,具体来操作的办法就是说,不要买太大包装的零食,或者说你买了特别大包装的零食,你可以把它花一点时间拆成一个一个小包装,如果没有小包装,你比如说饼干一大盒 对吧,可能几十块,你就花一点时间,用那些什么零食袋 保鲜膜,把它自己包装成一个小包装,然后放好 这样你晚上说,我今天就特别想吃零食,我不吃就过不去,我经常这样,这是很正常 人之常情,你就拿一小包 拿一小包以后,你吃了以后的话,实际上你就是满足了自己最开始,那个冰可乐的第一口那种感觉,你会觉得自己非常爽,那后边那几口的话,你有可能就能忍住就不吃了 对吧,所以说从卡路里上的这个角度来讲,你吃四块饼干那你假如说是100卡,但是你吃一块饼干,你只是25卡 那还不错,但是你吃一块饼干,给你带来的满足感 可能是80%,所以说你就是用25%的卡路里的摄入,来获得了80%的满足感,那何乐而不为呢 对吧,其实从另外一个方面讲,就是把这种零食分成小份,然后让晚上自己只吃一小份的话,从生理学上,或者说是这种神经生物学上也是有它的道理的,这就是因为我们的味蕾,我们的这些消化系统,甚至我们大脑的这些奖励系统,它都是对同样的信号的敏感度是逐渐降低的,就是你不断用同样的信号刺激它,它的敏感度会逐渐降低,你最典型的比如说我们很多时候吃这个辣的菜,对吧 麻婆豆腐超级辣 超麻超辣,你刚开始吃了觉得它非常辣 哇,这简直是太呛了 太刺激了,但是过一会儿吃一会儿的话,也就差不多就觉得没有那么辣了,就还好 实际上这是你的味蕾,包括你的神经系统,包括你这个整个的这些消化系统,它对它有一些适应,它就觉得没有那么难受,所以说这个反过来,就相当于是我们在吃那些零食,吃那些饼干的时候,你刚开始吃的时候,你是非常敏感的,你是觉得哇 这个好甜,这个好香啊 对吧,是非常爽的,但是你吃后边同样多的量,也就是卡路里同样多的情况下,给你带来的爽度,就是utility,经济学上叫utility,就没有那么多,所以说为什么要还要再吃后边那些呢,对吧 你就还是把那个卡路里集中在最前面一口,我就醒了 所以说就是一个小窍门吧,就是你把零食分得小一点,不管是从经济学上,还是从神经生物学上,从生理学上,都可以让你做到在摄入卡路里,卡路里最小的情况下,可以获得最大的满足感,可能对自己减肥有些帮助吧,下一条我们转战一下认知与情绪,最近我看有好的公司在裁员,微软好像也在裁员,我就想分享一些小窍门,从认知科学的角度,可以让大家在非常压力大的情况下,情绪好一点",
    ],
    keyPoints: [
      "边际效用递减:同一样东西每多吃一口,新增的满足感越小;一罐可乐 80% 的爽在头两口。",
      "零食别买大包装,拆成小包分装;一小包满足的是第一口,后面能忍住。",
      "四块饼干 100 卡 vs 一块 25 卡却有 80% 的满足;感官适应也站在这边。",
    ],
    platformCaption: "最近有朋友聊起一个话题:晚上零食停不下来,一吃就好几包,一算又是几百卡甚至上千卡,这一天减肥又失败了。\n\n其实有个办法,用一个经济学原理来破这个局:边际效用递减。同样的东西消费很多次,每多一次,得到的满足感是下降的。\n\n夏天打完球一身汗,拿起一罐冰可乐,第一口太爽了,简直是人生。第二口就没那么爽,第三口差不多,第八口第九口喝了跟没喝区别不大。每一口的卡路里一样,但一罐可乐 80% 的爽,集中在第一口第二口。\n\n把这个原理用到晚上吃零食上:不要买大包装。买了大包装,花一点时间拆成一个一个小包装;饼干一大盒,就用零食袋、保鲜膜自己分装好。\n\n晚上特别想吃,不吃过不去(我经常这样,人之常情),就拿一小包。你满足的是最开始那一口的感觉,后面那几口,很可能就能忍住。\n\n算一下:四块饼干 100 卡,一块 25 卡,但一块饼干带来的满足感可能是 80%。用 25% 的卡路里换 80% 的满足,何乐而不为。\n\n从生理学上这也说得通:味蕾、消化系统、大脑的奖励系统,对同一个信号的敏感度是逐渐降低的。麻婆豆腐刚入口超级辣,吃一会儿就觉得还好,这是感官适应。零食也一样,第一口最甜最香,后面同样的卡路里,爽度没那么多了。那为什么还要吃后面那些呢?把卡路里集中在最前面那一口就行了。\n\n小窍门:零食分得小一点。经济学、神经生物学、生理学都站在你这边,用最少的卡路里换最大的满足。\n\n#零食 #减肥 #边际效用递减 #卡路里 #小包装 #自控力 #饱腹感 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "零食",
      "减肥",
      "边际效用递减",
      "卡路里",
      "小包装",
      "自控力",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-cognitive-defusion",
    series: "friends-intelligence",
    sequence: 39,
    title: "被裁那天的「完蛋了」,不是事实",
    titleEn: "The day of the layoff: \"I'm done\" is a thought, not a fact",
    status: "published",
    publishedAt: "2026-11-01",
    language: "zh-Hans",
    durationSeconds: 404,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "我在现在的公司四年多,经历过两次裁员,有幸都没被裁,但我记得那些日子。被裁那天脑子里的「我完蛋了」,是一个想法,不是事实。",
    summary: "第一次以大厂工程经理的身份讲裁员。冷开场是最近一次裁员那天的办公室:很多人在哭,沙发上有女生悄悄流泪,会议室里几个人抱在一起告别;一封「your role is impacted」的邮件,几个小时后系统进不去,第二天连门都进不了。前两天微软又在裁员,厂里小伙伴在说「可能快轮到我们了」。于是分享心理治疗师常用的办法:认知解离 cognitive defusion(defuse = 拆引信)——认识到脑子里的想法和情绪不代表现实。收到邮件的人会把一条灾难链直接当成事实:没收入 → 还不起房贷 → 回国 → 学费没着落 → 流落街头;而「我完蛋了」和「我有一个想法:我完蛋了」是两回事,时时刻刻告诉自己这是一个想法,就能从深渊里拔出来一点。回头看:短期收入归零但有补偿金和时间,当时被影响的同事绝大多数现在的工作更上一层楼。孩子作业的灾难化(这题不会 → 考不好 → 没好初中好大学 → 社会底层)和恋爱分手的「再也遇不到」也是同一个机制。片尾:弹药库里多一种武器。片子用了被裁那天的「账」翻牌卡和「灾难化的阶梯」六格,字幕第一次用逐字变黄(只亮正在说的词,按音频对齐)。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-cognitive-defusion.mp4",
    aspect: "9:16",
    poster: "/videos/fi-cognitive-defusion/poster.jpg",
    captions: "/videos/fi-cognitive-defusion/captions.vtt",
    transcript: [
      "我在我现在的公司,工作了大约有三到四年了,可能四年多一些了,我经历过两次裁员,有幸我都没有被裁,但是我是记得那些日子的,我记得好像最近一次裁员的时候,我在办公室,就看到办公室里有很多人哭,我记得沙发上就有,女生在那悄悄地流泪,然后会议室里好像,有几个人还在哭,然后还互相拥抱,我觉得可能是应该在告别,因为IT的一些大厂,很多情况下,裁员是非常干脆利落的,就是你收到一封邮件上面写着,Your role is impacted,然后过几个小时,你的所有系统进不去,甚至你收到这封邮件的时候,除了邮件系统,其他系统你早就已经进不去了,就给你几个小时时间,跟同事道一下别,第二天的话你公司的门都进不了,的确是非常stressful,让人觉得非常绝望的一种过程,我看前两天微软好像又在裁员,一般像微软,这种IT大厂裁员的时候,其他的IT厂都会一片哀鸿遍野,人们都非常焦虑,像我们厂我又听到,很多小伙伴们在说,可能快轮到我们了,整体大环境不好,非常的理解,所以说今天我就想,跟大家分享一个,在非常焦虑的过程中,可以让自己稍微好受一点的办法,这个也是therapist,就是各种心理治疗师,经常给他们的client,给他们的病人,或者说给他们的patient,引入的一种概念,不是说我们每个人都是病人,而是说这种方法真的,可以在day to day帮到我们,这种办法就叫做认知解离,就是cognitive defusion,就是说我们要有能力认识到,我们现在脑子中有一些想法,有一些情绪,这些想法和情绪不代表现实,因为在我们非常stressful,我们非常压力大的时候,我们很容易把我们的情绪,把我们脑子可以想象出来的事情,直接认为这是事实,这种情况下 我们,就可以用到认知解离,cognitive defusion,defusion 的话就是分开,比如说你有个炸弹,你 defuse 就是把它,把这个引信拆掉,这叫 defuse 的过程,cognitive defusion就是说,在这种非常stressful的情况下,我们要认识到我们有一种想法,它不一定是事实,比如说很多人在收到,这封被裁员的邮件的时候,会想到完蛋了,我明天没有收入,我可能很久找不到工作,那么我可能还不起房贷,我可能得回中国,我可能孩子的学费没地方出,我可能流落街头,睡桥洞非常惨 对吧,就非常非常崩溃,但是你如果要是运用,cognitive defusion的过程,你就要想 我现在想的这些事情,它不是事实 它不是reality,它只是一种我脑子里,在非常压力大情况下,产生的一种想法,是我脑子的一种情绪的产物,cognitive defusion,最重要的一点就是,你要认识到说我现在完蛋了,和我有一种想法,我现在要完蛋了,这两个是不同的,你要时时刻刻告诉自己,我现在有一种想法,这种这个想法 是我现在要完蛋了,你没有听出来 就是你有,一种想法暗指着,这个想法不一定是真实的 对吧,如果有这种能力,你就可以从,这个stressful的情况中,稍微跳出来一点,我们就还要回到,具体裁员这块来说,你想 我们的确是短时间内,收入会降为零,对吧 但是很多人会有一些补偿金,你可能还有一些找工作的时间,就算你是在补偿金的过程中,你没有找到工作,那实际上我现在回头看,看我当时那些,当时被裁员被影响的那些同事,他们都是非常优秀的人,他们到现在,其实大部分人 绝大部分,人都找到了比,就是当时还要好,还要更上一层楼的工作,实际上他们的情况是变好了,所以说 回到,我们的cognitive defusion,这个认知解离这个过程,如果你当时想的是,我要还不起房贷,我要流落街头,那这个事情,现在回头看是不成立的 对吧,所以说如果当时,你要是能告诉自己,这个事情是我的emotion,那你实际上就把自己,从这种绝望的深渊中,拔出来了一些,其实也不光是裁员,还有其他例子 你比如说,我经常跟孩子打架,不好好看书,不好好练琴之类的,尤其是这种,可能上小学上初中,如果要是不好好写作业,我知道家长压力非常大,你可能今天晚上看着孩子,这么简单的题又不会做,你可能非常焦虑 对吧,很多家长的脑子里想的都是,他这么简单的题不会做,那以后稍微难一点的,肯定更不会做,那他考试肯定考不好,肯定考不上好初中,肯定考不上好高中,那绝对上不过好大学,一辈子平平庸庸,或者说是一辈子,肯定是沦为社会底层,绝对完蛋了,那这就是非常经典的,一个catastrophizing,就是灾难化的过程,我们在教孩子的时候,经常容易这样想,我觉得很多家长在辅导自己孩子,做功课的时候可能都有这种想法,对吧 但是你要认识到用,你这个认知解离的过程,你会想到说我现在有一个想法,我认为我的孩子要完蛋了,他要庸庸 碌碌地度过一生,这种想法不是真实的,因为你的孩子后面,可能会有各种各样的机会,会有世界会变得这么快 对吧,他们以后会有各种,面对各种各样的机遇挑战,绝对不会因为,他今天晚上作业没有做好,就把他的一生整个都决定了,所以说你要告诉自己,不是他要完蛋了,而是我现在脑子里有一个想法,他要完蛋了 但是,这个想法不一定是真的,这是一种能力,比如说你可能在谈恋爱,然后可能觉得自己年龄也不小了,有的时候我知道有人有年龄焦虑,当然我觉得没有必要,你可能说我现在,有一个这么好的人,然后我现在这个关系,进展也不是很顺利,可能是要分手,然后我就非常焦虑,我觉得我可能再也,遇不到合适的人了,我年龄不允许了,我怎么怎么样,然后从此以后的话,是不是要孤独终老,要孤独一生 要完蛋了,要面对各种各样的压力,你现在就要用,cognitive defusion的过程说,我有一个想法,这个想法是 如果,我要和这个人分手,那我就完蛋了 对吧,你要认识到这个想法不是事实,不是reality,你可能会后面遇到,非常非常好的人,你也可能会没有遇到,非常好的人走入这种亲密关系,但是你有很多朋友,你有很好的爱好,你自己会也过得很不错,很多人都是这样,所以说我今天,就把这个therapist,经常用的这一个概念的话,也告诉大家,希望可以大家,在非常stressful的时候,有意识的锻炼一点这样的能力,甚至在不 stressful的,时候也锻炼一点这样的能力,这样你在真 stressful 的时候,就希望你的弹药库里多了,一种武器,可以对付世间的各种坎坷,我们下一条看一看,为什么晚上睡不好的话,第二天会很愿意吃垃圾食品,这个背后的生理学的原因,到底是什么",
    ],
    keyPoints: [
      "认知解离:脑子里的想法和情绪不代表现实;「我完蛋了」和「我有一个想法:我完蛋了」是两回事。",
      "被裁那天的灾难链(没收入 → 房贷 → 回国 → 学费 → 流落街头)回头看不成立:有补偿金、有时间,同事们大多更上一层楼。",
      "孩子作业和恋爱分手是同一个灾难化机制;压力大的时候有意识地练这个能力,弹药库里多一种武器。",
    ],
    platformCaption: "前两天微软又在裁员。大厂一裁员,整个行业都焦虑,我们厂里也有小伙伴在说:可能快轮到我们了。我非常理解。\n\n我在现在的公司四年多,经历过两次裁员,有幸都没被裁,但我记得那些日子。最近一次,办公室里很多人在哭,沙发上有女生悄悄地流泪,会议室里几个人抱在一起告别。大厂裁员很干脆:一封邮件,your role is impacted,几个小时后所有系统进不去,第二天连公司的门都进不了。非常绝望。\n\n今天分享一个心理治疗师常给来访者的办法,普通人每天都用得上:认知解离,cognitive defusion。defuse 是拆引信。它的意思是,你要有能力认识到:脑子里的想法和情绪,不代表现实。压力大的时候,我们最容易把脑子里想象出来的事,直接当成事实。\n\n收到那封邮件的人常常会想:完蛋了,明天没收入,很久找不到工作,还不起房贷,孩子学费没着落,流落街头。认知解离最重要的一点:「我完蛋了」和「我有一个想法:我完蛋了」,是两回事。时时刻刻告诉自己,这是一个想法,它不一定是真的。能做到这一点,你就能从那个深渊里拔出来一点。\n\n回头看:短期收入确实归零,但有补偿金,有找工作的时间。当时被影响的同事都很优秀,绝大部分人现在的工作比当时更上一层楼。「还不起房贷、流落街头」现在看是不成立的。\n\n不只是裁员。辅导孩子写作业,这么简单的题又不会,家长脑子里立刻一条链:以后更难的肯定不会,考试考不好,考不上好初中好高中,没好大学,一辈子沦为社会底层。这是典型的灾难化,catastrophizing。你要告诉自己:不是他要完蛋了,是我有一个想法「他要完蛋了」,而这个想法不是真的。世界变得这么快,他以后有的是机会。\n\n谈恋爱也一样。关系不顺要分手,觉得再也遇不到合适的人,孤独终老。这是一个想法,不是事实。你可能遇到更好的人,也可能没有,但你有朋友、有爱好,自己也会过得不错,很多人都是这样。\n\n希望大家在压力大的时候,甚至不压力的时候,有意识地练一练这个能力。弹药库里多一种武器,对付世间的各种坎坷。\n\n#裁员 #认知解离 #焦虑 #心理学 #情绪管理 #灾难化 #职场 #大厂 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "裁员",
      "认知解离",
      "焦虑",
      "心理学",
      "情绪管理",
      "灾难化",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-sleep-appetite",
    series: "friends-intelligence",
    sequence: 40,
    title: "没睡好的第二天,为什么只想吃垃圾食品",
    titleEn: "Why a bad night makes you crave junk food",
    status: "published",
    publishedAt: "2026-11-04",
    language: "zh-Hans",
    durationSeconds: 173,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "昨晚没睡好,今天就特别想吃甜的、油的。两个原因:古老的储能信号,和没电的刹车系统。",
    summary: "睡眠一差,食欲就异常,专挑能量高又不健康的东西。原因一是古老的储能信号:睡眠被剥夺时,身体和大脑那套古老的系统发出「正处在危机之中」的信号——几万年前山洞里的祖先睡不好面对的是部落侵袭、自然灾害、猛兽,进化出来的反应就是多储备能量、多吃一点。原因二是刹车系统没电:大脑里负责「不做」的抑制系统进化得晚,睡眠不足时整体能量低,刹车的供给先掉线;看到一个月饼、一块巧克力,伸手去拿的系统照常工作,刹车本该说「别拿」却没电了。两个原因叠加,就是不自觉地吃很多垃圾食品;凌晨夜宵摊的东西更咸更油更辣,正好对应身体那时的需求。说一千道一万,减肥、增肌、健康饮食,都要先把觉睡好。真图:Greer、Goldstein 与 Walker 2013 年发表于 Nature Communications 的睡眠剥夺与食物渴望研究页;片中的「两套系统」矩阵、月饼/巧克力气泡与伸手去拿/刹车双卡。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-sleep-appetite.mp4",
    aspect: "9:16",
    poster: "/videos/fi-sleep-appetite/poster.jpg",
    captions: "/videos/fi-sleep-appetite/captions.vtt",
    transcript: [
      "可能很多小伙伴都注意,到一种现象,就是如果我们昨天没有睡好,今天食欲就会变得比较异常,就会特别愿意吃那些垃圾食品,什么甜的油的 总之,就是能量非常高,但是又不是很健康的东西,那么到底是怎么回事呢,为什么睡眠会影响我们的食欲,尤其是让我们吃那些,不是很健康的东西,其实主要有两方面的原因,第一方面的原因就是我们,睡眠被剥夺的情况下,我们身体这套古老的系统,和身体和大脑一起,它会给我们一个信号,就是说我们现在是处于,一种危机之中,那么可能几万年前,甚至十几万年前,我们还在山洞中住着的时候,我们这种古老的祖先,他们睡不好的时候面对的情况,可能是有别的部落来侵袭,可能是有自然灾害,可能是有大老虎来侵袭猛兽,所以说他们的这套系统进化出来,就是要多储备能量,就是要多吃一些东西,以备大老虎来的时候的话,我们可以和他们战斗,所以说睡眠不好给我们,大脑和身体的一个信号,就是说有事情发生赶紧储备能量,所以说你就会愿意多吃,这是一个情况 第二种原因,就是我们大脑中的这套刹车系统,我之前小红书也讲过,刹车这个 Inhibition 这套系统,它是让我们去不做什么事情,但是刹车这套系统,所谓让你不做什么事情,它进化得比较晚,它比让我们去做什么事情,比如说我们去多吃,我们去冲动地做事情的这套系统,要比刹车这套系统进化得早,所以说当我们睡眠被剥夺,我们整体的能量是一种,比较低的状态下,我们对这套刹车系统的供给,是能量的供给是降低的,也就是说刹车这套系统,在我们睡眠,被剥夺的时候不太好用,那具体的情况就是,我们没睡好 身体能量很低,看到一个非常甜的东西 一个月饼,一个巧克力,那我们这套,让我们伸手去拿的系统,还在正常工作,刹车系统说你别去拿,吃了以后会胖,这套系统没有正常工作,所以说你就伸手去拿了,那个巧克力就把它吃了,所以说其实就是这两个原因,两个原因加在一起,首先在困的情况下,我们身体想收集更多的能量,其次我们又没有能力刹车,那就会造成我们去,不自觉地吃很多垃圾食品,其实你可以想一下 在夜宵,比如凌晨一两点,大街上卖那些东西,都要比平时要更咸,或者是更油 或者是更辣,就是会让你感官的刺激,更强烈一点,这也就是应对了,我们的身体的需求,所以说说一千道一万,就是不管你是想减肥也好,是想增肌也好,或者是健康饮食 in general,吃得好一点,吃得健康一点也好,还是要关注一下自己的睡眠,你只有睡好了 才能为吃得好,作为一个前提条件",
    ],
    keyPoints: [
      "原因一:睡眠被剥夺时,身体发出「危机」信号,古老的反应是多储备能量、多吃。",
      "原因二:刹车(抑制)系统进化得晚,能量低时最先没电,看到甜食拦不住伸手去拿。",
      "减肥、增肌、健康饮食都以睡好为前提;夜宵摊更咸更油更辣,正对应身体那时的需求。",
    ],
    platformCaption: "昨晚没睡好,今天就特别想吃甜的、油的、高脂肪的。很多小伙伴都注意到这个现象:睡眠一差,食欲就异常,专挑能量高又不健康的东西。到底是怎么回事?主要有两个原因。\n\n第一个原因:古老的储能信号。睡眠被剥夺的时候,身体和大脑这套古老的系统会给一个信号:我们正处在危机之中。几万年前住在山洞里的祖先,睡不好的时候面对的是别的部落来侵袭、自然灾害、大老虎猛兽。这套系统进化出来的反应就是:多储备能量,多吃一点,大老虎来了才有力气战斗。所以睡不好,大脑和身体收到的信号是:有事情发生,赶紧储备能量,你就愿意多吃。\n\n第二个原因:刹车系统没电。我之前讲过大脑里的刹车系统 Inhibition,它负责让我们「不做」什么事情。它进化得比较晚,比让我们去做、去多吃、去冲动的那套系统晚得多。睡眠被剥夺时整体能量很低,给刹车系统的能量供给也降低,刹车就不太好用了。\n\n具体就是:没睡好,身体能量很低,看到一个非常甜的东西,一个月饼,一个巧克力。让我们伸手去拿的系统还在正常工作;刹车系统本该说「别拿,吃了会胖」,但它没电了。于是你就伸手把巧克力吃了。\n\n两个原因加在一起:困的时候身体想收集更多能量,同时又没有能力刹车,结果就是不自觉地吃很多垃圾食品。你可以想一下夜宵:凌晨一两点,大街上卖的东西都比平时更咸、更油、更辣,感官刺激更强。这正好应对了身体那时候的需求。\n\n说一千道一万,不管你是想减肥、想增肌,还是想吃得健康一点,都要关注自己的睡眠。只有睡好了,才能为吃得好提供前提条件。\n\n#睡眠 #食欲 #垃圾食品 #减肥 #自控力 #刹车系统 #营养智慧 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "睡眠",
      "食欲",
      "垃圾食品",
      "减肥",
      "自控力",
      "刹车系统",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-dare-to-be-happy",
    series: "friends-intelligence",
    sequence: 41,
    title: "不敢快乐,大脑会慢慢倒向抑郁",
    titleEn: "Dare to be happy: suppressed joy tilts the brain toward depression",
    status: "published",
    publishedAt: "2026-11-07",
    language: "zh-Hans",
    durationSeconds: 203,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "老婆说我不能接受别人的夸赞:每次都接一句「运气好」「没什么」。查了一下,长期不敢快乐,是容易导致抑郁的。",
    summary: "从老婆的一句话说起:你怎么不能接受别人的夸赞?每次都接「运气好」「也没什么」。查了之后发现,长期处在不敢快乐、不允许自己快乐、不承认自己成就的状态里,容易导致抑郁(当然我没有抑郁)。这可能跟中国传统文化有关:儒家的谦虚、集体主义的「成绩是集体给的机会」,在这种环境里长大的人容易变成这样。机制上,大脑总在收集两种信号——快乐的信号和危险的信号,正常情况下两者差不多、此消彼长,人处在平常状态;如果有意识地压制快乐(没什么、不能快乐、不值得、只是外部环境、千万别骄傲),威胁信号不变、快乐信号被压低,天平慢慢倾斜,大脑里全是威胁,自然向抑郁那边倒;雪上加霜的是有些人还放大威胁:想太多、过度分析、灾难化。所以做出成绩就告诉自己:我做得很好,我要快乐一下。真图:维基 Expressive suppression「与抑郁的关联」段、Negativity bias「天平」段、谦虚词条;片中的「天平」矩阵、快乐信号/危险信号双卡、想太多/过度分析/灾难化名牌。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-dare-to-be-happy.mp4",
    aspect: "9:16",
    poster: "/videos/fi-dare-to-be-happy/poster.jpg",
    captions: "/videos/fi-dare-to-be-happy/captions.vtt",
    transcript: [
      "这两天我跟我老婆聊天,她就说你这个人怎么,不能接受别人的夸赞呢,每次说你什么,什么东西做得不错的时候,你就马上接一句 这运气好,也没有什么,好像也说不到什么,我一想好还真是这样,很多情况下,我的确有些事做得还不错,工作上生活中,包括我瘦了不少,都是做得还可以的,但是别人说我的时候的话,好像我自然不,自然的总是谦虚一下,然后就说这没有什么,这是条件运气的结果,后来我还真查了一下,这种情况好像还真是不太好,如果人长期处在一种不敢快乐,不允许自己快乐,或者说不承认,自己的成就的情况下,这种是容易导致depression,就是容易导致抑郁,当然我没有抑郁,我只是说这种情况容易导致抑郁,其实我觉得可能,跟中国的传统文化也有关,我们在中国传统文化,这个熏陶之下长大的很多孩子,和其他文化相比,可能都是比较内敛 比较谦虚,是因为我们所谓儒家的传统文化,都是教导我们,你有个成绩 可能是条件好 要谦虚,不要太张扬 对吧,甚至我们,这种长期的集体主义的这种教育,也是说你有个成绩以后的话,很多情况都是集体给你的机会,所以说你做得好的话,不要太骄傲 都是这种情况,那在这种环境中成长下来的话,的确会容易产生像我这种情况,不知道在镜头前的小伙伴,是不是也有类似的情况,那为什么说不敢快乐,这种事情容易导致抑郁症呢,这是因为我们的大脑,总是在收集两种信号,一种就是快乐的信号,就是说这些事情还不错,这些事情很开心,我明天要去做什么什么事情,我很喜欢 这是一些快乐的信号,另外一种就是在收集一些危险,就是好像后边要有什么考试,我还不太会,我比较难受,明天的工作压力很大,我也比较难受,那么正常情况下,这两种信号可能差不太多,此消彼长 一会开心,一会比较危险,然后我们人就处于,一种比较平常的状态,可是如果要是我们有意识,地去压制那种开心和快乐,任何一个快乐的事情来了以后,你都觉得这没有什么,这个可不能快乐,你不要想说不定明天会变得更差,或者说这个东西不值得快乐,它只是外部环境造成的,我可千万不能谦虚 不能骄傲,你就实际上把这种两种信号,不自然地就变得不平衡了,就算那种未知的风险的信号,它是不会变的 那你快乐的信号,你不断地压制它,慢慢就会让天平变成倾斜,你的大脑里全都是threat,全都是不开心的事情,那么你既然自然而然地,就向抑郁的方面去倾斜了,雪上加霜 是可能有些人还会放大,这个threat的信号,就是说这个事情有很多,overthinking overanalyzing catastrophizing,各种各样的心理学的动因,我们以后可以慢慢讲,如果你要还不幸的情况下,是你不断压制你的快乐,同时你还会不断放大你的痛苦,那么你就会在难受的,状态下越走越远,所以说我就提醒大家,如果有小伙伴说我一样,总是好像处在一种,不太敢快乐的这种状态,那你就告诉自己说,你做出了什么成绩以后的话,说我做得很好,这个是一个很厉害的成绩,我做得不错,我要快乐一下",
    ],
    keyPoints: [
      "长期不敢快乐、不承认自己的成就,容易导致抑郁;儒家的谦虚和集体主义教育让很多人习惯压制快乐。",
      "大脑在收集两种信号:快乐和威胁;压制快乐,天平就向威胁倾斜,再放大威胁(想太多、灾难化)就越走越远。",
      "做出成绩就告诉自己:我做得很好,这是很厉害的成绩,我要快乐一下。",
    ],
    platformCaption: "这两天我跟我老婆聊天,她说:你这个人怎么不能接受别人的夸赞呢?每次说你什么东西做得不错,你马上接一句「这运气好」「也没什么」。我一想,还真是这样。工作上、生活中,我的确有些事做得还可以,但别人一说,我就自然而然地谦虚一下:这没什么,是条件和运气的结果。\n\n后来我查了一下,这种情况还真不太好。如果一个人长期处在不敢快乐、不允许自己快乐、不承认自己成就的状态里,是容易导致抑郁的。(当然我没有抑郁,只是说这种情况容易导致。)\n\n我觉得这可能跟中国的传统文化有关。在儒家文化熏陶下长大的孩子,和其他文化相比都比较内敛、比较谦虚:你有个成绩,可能是条件好,要谦虚,不要太张扬;长期的集体主义教育也在说,成绩是集体给你的机会,做得好不要太骄傲。在这种环境里长大,的确容易变成我这样。不知道镜头前的小伙伴是不是也有类似的情况。\n\n为什么不敢快乐容易导致抑郁?因为我们的大脑总是在收集两种信号。一种是快乐的信号:这些事还不错,很开心,明天要去做喜欢的事。另一种是危险的信号:后面有考试我还不会,明天工作压力大,我难受。正常情况下这两种信号差不太多,此消彼长,一会儿开心一会儿担心,人就处在一种平常的状态。\n\n可是如果我们有意识地压制开心和快乐,任何快乐的事来了都觉得没什么、可不能快乐、说不定明天会更差、这不值得、只是外部环境造成的、千万不能骄傲——你就把两种信号弄得不平衡了。未知风险的信号不会变,快乐的信号被你不断压低,天平慢慢就倾斜了:大脑里全是威胁,全是不开心的事,自然而然地向抑郁那边倾斜。雪上加霜的是,有些人还会放大威胁信号:想太多、过度分析、灾难化。一边压制快乐,一边放大痛苦,就会在难受的状态里越走越远。\n\n所以提醒一下跟我一样、总是不太敢快乐的小伙伴:你做出了什么成绩,就告诉自己——我做得很好,这是一个很厉害的成绩,我做得不错,我要快乐一下。\n\n#不敢快乐 #抑郁 #谦虚 #心理学 #情绪管理 #儒家文化 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "不敢快乐",
      "抑郁",
      "谦虚",
      "心理学",
      "情绪管理",
      "儒家文化",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-stress-switch-vision",
    series: "friends-intelligence",
    sequence: 42,
    title: "压力大的时候,往前走",
    titleEn: "Stress switch 1/5 · Vision: walk forward, or let your eyes pretend to",
    status: "published",
    publishedAt: "2026-11-10",
    language: "zh-Hans",
    durationSeconds: 206,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "澳洲加息五次、Canva 裁员 1200 人,大家压力都很大。我连着拍了五条「压力保护开关」,第一条:走起来,世界在后退,杏仁核就安静下来;走不了,眼睛左右看十几次。",
    summary: "五个压力保护开关的第一条:视觉系统。压力增大时如果能走起来、跑起来,视觉里出现「全世界在后退」的成像,这种成像会降低杏仁核(大脑侦查风险的器官)的敏感度,杏仁核越不敏感,我们对压力的体感就越低。这是古老的保护机制:数百万年来祖先遇到危险的办法几乎都是向前走、向前跑——逃命、采集、打猎都是向前移动,大脑把「身体向前、世界后退」和「事情正在变好」联系了起来。没条件出去走(在公司、在晚上)就用小办法:头不动,眼睛先看左边再看右边,重复十几次甚至几十次,实验里验证过同样能降低杏仁核敏感度——用移动的目光给大脑一个「我正在往前走」的假象。开头的新闻背景:澳联储今年第五次加息(4.85%,十八年最高)、Canva 裁员 1200 多人(22%)。真图:ABC 加息报道、Canva 裁员报道、维基 Amygdala、EMDR 词条;片中的五开关锚表、逃命/采集/打猎气泡、第一人称林间路和篝火 B-roll。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-stress-switch-vision.mp4",
    aspect: "9:16",
    poster: "/videos/fi-stress-switch-vision/poster.jpg",
    captions: "/videos/fi-stress-switch-vision/captions.vtt",
    transcript: [
      "央行连续加息,大家压力都暴大,尤其是有房贷,每个人的房贷都涨了好几千块钱,平白无故的生活就变得拮据起来,然后很多IT 厂都在裁员,澳洲本土最大的IT公司之一,Canva裁员了1200多人,应该是有22%的员工,所以说小伙伴们,也都是一片哀鸿遍野,很多人也说自己压力又暴大,一方面工作不稳,另一方面房贷增加,简直是双管齐下,实在是让人感到难受,我下面连着拍四五条视频吧,我没有办法,让大家的经济压力减小,但是我希望我可以分享一些,在很困难的情况下,怎么让大家的压力稍微减小一些,都是几分钟,几秒钟都可以做的事情,希望在那些非常困难的时刻,这些可以帮到你,第一个压力保护,开关是我们的视觉系统,如果在压力增大的时候,我们可以走起来或者跑起来,那我们的视觉系统就会有,一种全世界正在倒退的成像,这种成像就会降低我们杏仁核,也就是Amygdala的敏感度,因为杏仁核是我们大脑,侦查风险的一个器官,它越敏感,我们对压力的敏感性就越高,所以当杏仁核的敏感度,降低的时候,我们对压力的敏感性就会降低,那我们的体感就是压力降下来了,其实向前走让我们压力下降,这是大脑的一种古老的保护机制,我们可以想一下,数百万年来,我们的祖先每当遇到危险的时候,解决办法,几乎都是要向前走或向前跑,比如说遇到野兽的追捕,我们的祖先要没命地奔跑,这是逃命的过程,或者说食物不够了,我们的祖先要出去采集或者打猎,那这也是一个向前移动的过程,经过数百万年的进化,我们的大脑就把身体向前移动,整个世界在倒退这种视觉成像,和事情正在变好,这件事情联系了起来,也就是说我们的大脑学会了,如果我们在向前走,那事情肯定在变好,这就是为什么向前走,这种视觉成像,可以让我们减少压力,可是当我们压力提高的时候,如果要是没有条件,或者机会出去走或者跑,比如说现在是在公司,比如说现在是在晚上,我们不能马上出去走 怎么办,那其实有一个小办法,就是我们可以把我们的眼睛,先看向左边再看向右边,甚至可以头不动的情况下,比如说看向左边 看向右边,再看向左边 再看向右边,重复十几次甚至几十次,这种过程在实验中,已经得到了验证,是可以降低杏仁核的敏感度,就和我们出去走或,出去跑的效果差不多,也就是说我们通过移动,目光给大脑一个假象,让大脑以为我们正在向前走,也就可以激发降低杏仁核,敏感度的那套生化过程,所以说这就是第一个小窍门,往前走 往前跑,或者说让大脑以为你在往前走,或者往前跑 来降低压力",
    ],
    keyPoints: [
      "压力大时走起来、跑起来:「世界在后退」的视觉成像会降低杏仁核的敏感度,对压力的体感随之变低。",
      "这是数百万年进化出的保护机制:祖先遇险的办法几乎都是向前走、向前跑,大脑把向前移动和「事情在变好」联系在一起。",
      "走不了就头不动、眼睛左看右看重复十几次——移动的目光给大脑「我在往前走」的假象,效果和出去走差不多。",
    ],
    platformCaption: "最近澳洲的糟心新闻一个接一个:央行今年已经加了五次息(11 月 3 日刚加到 4.85%,十八年来最高),有房贷的每个月平白多出好几千;IT 公司接连裁员,前天澳洲本土最大的 IT 公司之一 Canva 裁了 1200 多人,占 22%。工作不稳加房贷上涨,双管齐下,很多小伙伴压力都很大。\n\n我没办法让大家的经济压力变小,但我可以分享一些身体上的「压力保护开关」:在最困难的时候,几秒钟、几分钟就能做的事。我连着拍了五条,这是第一条。\n\n开关一:视觉系统。压力增大时如果能走起来、跑起来,视觉里就会出现「全世界在后退」的成像。这种成像会降低杏仁核(大脑侦查风险的器官)的敏感度,杏仁核越不敏感,我们对压力的体感就越低。这是一种古老的保护机制:数百万年来,祖先遇到危险的解决办法几乎都是向前走、向前跑——逃命、采集、打猎都是向前移动。大脑把「身体向前移动、世界向后倒退」和「事情正在变好」联系了起来。\n\n没条件出去走怎么办?在公司、在晚上,有一个小办法:头不动,眼睛先看左边,再看右边,重复十几次甚至几十次。实验里验证过,这样可以降低杏仁核的敏感度,效果和出去走一走差不多——用移动的目光给大脑一个「我正在往前走」的假象,同样能激发那套降压的生化过程。\n\n这是压力保护开关 1/5。下一条:眼部肌肉。\n\n#压力 #焦虑 #杏仁核 #裁员 #房贷 #心理学 #神经科学 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "压力",
      "焦虑",
      "杏仁核",
      "裁员",
      "房贷",
      "心理学",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-stress-switch-eyes",
    series: "friends-intelligence",
    sequence: 43,
    title: "眉头一松,压力就降一截",
    titleEn: "Stress switch 2/5 · The muscles around your eyes",
    status: "published",
    publishedAt: "2026-11-12",
    language: "zh-Hans",
    durationSeconds: 112,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "横眉竖眼、眉头紧锁——眼周的肌肉和情绪是一回事。反过来:闭眼、松开眉头、慢慢睁开,再看一眼余光里的门窗灯,压力值跟着降。",
    summary: "五个压力保护开关的第二条:眼部周围的肌肉。形容一个人情绪高涨我们会说横眉竖眼、眉头紧锁,因为眼周肌肉和情绪息息相关;反过来,有意识地放松眼部周围的肌肉,压力值也会随之下降。现在就能试:先闭上眼睛,有意识地放松眼周肌肉让它变柔和,再缓缓睁开,会体会到压力稍微降下来。还有一个类似的做法:注意余光(peripheral vision)里的东西——眼睛看着正前方不动,去注意左边有门、右边有窗、上面有灯、下面有桌子和地毯,把注意力放在余光里物体的颜色和质感上,这个过程同样会降低杏仁核的敏感度。非常紧张的时候两招一起用:闭眼、松眉、缓缓睁开、再把注意力放到余光里上下左右的物体上;几乎任何时候都能用,可操作性很强。片中的眼周肌肉示意图、五开关锚表;上下左右那段是本人的示范,不盖卡。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-stress-switch-eyes.mp4",
    aspect: "9:16",
    poster: "/videos/fi-stress-switch-eyes/poster.jpg",
    captions: "/videos/fi-stress-switch-eyes/captions.vtt",
    transcript: [
      "第二个压力保护,开关是我们眼部周围的肌肉,不知道大家有没有,注意到一种说法,每当我们压力很大,或者是我们描述一个人,情绪非常高涨的时候,我们会说这个人横眉竖眼,会说这个人眉头紧锁,这就是因为我们眼部周围的肌肉,和我们的情绪是非常息息相关的,那么反过来说 当,我们有意识地放松,眼部周围的肌肉的时候,我们的压力值也会随之下降,我们可以试一下,比如说现在我们先闭上眼睛,然后有意识地放松,眼部周围的肌肉,让它变得柔和,然后再缓缓地睁开眼睛,这个过程你会体会到自己的压力,值会稍微降下来一些,还有一个类似的做法,就是我们可以有意识地注意,视野中余光内的物体,就是peripheral vision,比如说现在我的眼睛,在看向正前方,我没有移动我的视野的时候,我会注意到我左边有门 右边有窗,上边有灯 下面有桌子和地毯,那整个这个过程就是我,把我的注意力放在了,我余光中的物体,和它的颜色它的质感,那这个过程也会降低,杏仁核的敏感度,从而降低我们的压力值,所以说当我们非常紧张的时候,就可以这两个技巧一起用,闭上眼睛 放松眼部周围的肌肉,然后再缓缓地睁开眼睛,把注意力集中,到余光里的物体上下左右,就会有效地降低我们的压力值,这一套做法的优点是几乎,任何时候你都可以用,可以说非常实际,可以说可操作性很强",
    ],
    keyPoints: [
      "眼周的肌肉和情绪息息相关:横眉竖眼、眉头紧锁都是情绪写在眼周;反过来放松眼周肌肉,压力值随之下降。",
      "闭眼、有意识地放松眼周肌肉、再缓缓睁开——几秒钟就能体会到压力降下来一点。",
      "余光法:眼睛看正前方不动,去注意余光里的门、窗、灯、地毯和它们的颜色质感,同样降低杏仁核敏感度;两招一起用,任何时候都能做。",
    ],
    platformCaption: "压力保护开关 2/5:眼部周围的肌肉。\n\n形容一个人情绪高涨,我们会说横眉竖眼、眉头紧锁——因为眼部周围的肌肉和情绪息息相关。反过来,有意识地放松眼部周围的肌肉,压力值也会随之下降。\n\n可以现在试一下:先闭上眼睛,有意识地放松眼周的肌肉,让它变柔和,再缓缓地睁开。你会体会到压力稍微降下来一些。\n\n还有一个类似的做法:注意余光(peripheral vision)里的东西。眼睛看着正前方不动,去注意左边有门、右边有窗、上面有灯、下面有桌子和地毯——把注意力放在余光里物体的颜色和质感上。这个过程同样会降低杏仁核的敏感度,从而降低压力。\n\n非常紧张的时候,两招一起用:闭眼,放松眼周,缓缓睁开,再把注意力放到余光里上下左右的物体上。这套做法的好处是几乎任何时候都能用,可操作性很强。\n\n上一条:视觉(往前走)。下一条:表情。\n\n#压力 #焦虑 #余光 #放松 #心理学 #神经科学 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "压力",
      "焦虑",
      "余光",
      "放松",
      "心理学",
      "神经科学",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-stress-switch-face",
    series: "friends-intelligence",
    sequence: 44,
    title: "强迫自己笑几秒,真的有用",
    titleEn: "Stress switch 3/5 · Make yourself smile for a few seconds",
    status: "published",
    publishedAt: "2026-11-15",
    language: "zh-Hans",
    durationSeconds: 107,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "表情不只是情绪的结果,也是原因。19 个国家、3700 多人的实验:笑完,压力真的小一点。压力上来时强迫自己笑几秒,听着变态,但有用。",
    summary: "五个压力保护开关的第三条:面部表情。我们通常认为表情是情绪的反应——高兴了笑、难过了哭;但表情也会反过来影响情绪,表情可以是原因、情绪是结果。一项横跨 19 个国家、3878 名参与者的实验(Coles 等,Nature Human Behaviour 2022,「Many Smiles」协作)里,参与者在做出微笑表情之后都体验到了情绪的正向变化:压力减小,或者变得更开心了一些;2019 年 Psychological Bulletin 的荟萃分析(138 项研究、1.1 万人)结论相同。具体做法很简单:感觉到压力上来的时候,强迫自己笑一下——我们是在用面部表情和感受之间的连接,让感受发生一点正向的变化。现在就可以试:暂停视频,让面部表情笑起来,维持几秒钟,再仔细感受自己的心情,会发现稍微开心了一点点、压力稍微降了一点点。真图:Nature Human Behaviour 2022 论文页(n = 3,878、19 个国家)、ScienceDaily 对 2019 荟萃分析的报道;片中的表情→情绪双卡、五开关锚表。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-stress-switch-face.mp4",
    aspect: "9:16",
    poster: "/videos/fi-stress-switch-face/poster.jpg",
    captions: "/videos/fi-stress-switch-face/captions.vtt",
    transcript: [
      "第三个压力保护,开关是我们的表情,我们经常认为表情是我们,情绪的一种反应,比如说我们高兴的时候会笑,难过的时候会哭,但实际上表情也会影响,到我们的情绪,就是表情可以是原因,情绪有可能是结果,在一项横跨19个国家,超过3700名,参与者的心理学实验中,这些参与者在微笑之后,都体验到了情绪的正向变化,也就是压力减小,或者是变得更开心了一些,那具体怎么做呢 很简单,在我们感觉到自己,压力提高的时候,我们可以强迫自己笑一下,这个听起来好像有点变态,好像有点强迫自己高兴,但实际上你要认识到,我们是在用自己面部,表情和自己感受的连接,来尝试使我们的感受,发生一些正向的变化,具体的操作方式就是,我们现在就可以试一下,比如说你可以先暂停这个视频,然后让自己面部表情笑起来,可以维持几秒钟,然后你仔细感受自己心情,你会发现你稍微开心了一点点,你的压力会稍微降下一点点,这就是因为我们的面部表情,和我们的情绪,感受是非常紧密相关的,它们是互为影响的,其实你可以想一下,为什么那些有人大笑的那种,视频感染力那么强,这也就是情绪,可以影响到我们的感受,这就是第三个压力保护开关,面部表情",
    ],
    keyPoints: [
      "表情不只是情绪的结果,也可以是原因:做出笑的表情,感受会跟着往正向变一点。",
      "19 国 3878 人的实验(Nature Human Behaviour 2022)和 138 项研究的荟萃分析都验证了:笑之后压力减小、心情变好一些。",
      "压力上来时强迫自己笑几秒,维持住,再感受心情——用表情和感受之间的连接,给情绪一点正向推动。",
    ],
    platformCaption: "压力保护开关 3/5:面部表情。\n\n我们通常认为表情是情绪的反应:高兴了笑,难过了哭。但表情也会反过来影响情绪——表情可以是原因,情绪是结果。\n\n一项横跨 19 个国家、超过 3700 名参与者的心理学实验里,参与者在微笑之后都体验到了情绪的正向变化:压力减小,或者变得更开心了一些。\n\n具体怎么做?很简单:感觉到压力上来的时候,强迫自己笑一下。听起来有点变态,好像在强迫自己高兴,但你要认识到,我们是在用面部表情和感受之间的连接,让感受发生一点正向的变化。\n\n现在就可以试:暂停视频,让面部表情笑起来,维持几秒钟,然后仔细感受自己的心情。你会发现稍微开心了一点点,压力稍微降了一点点。因为面部表情和情绪感受是紧密相关、互为影响的。你可以想一下,为什么有人大笑的视频感染力那么强——这也是情绪的一种传递。\n\n上一条:眼部肌肉。下一条:呼吸。\n\n#压力 #表情 #微笑 #心理学实验 #情绪 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "压力",
      "表情",
      "微笑",
      "心理学实验",
      "情绪",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-stress-switch-breath",
    series: "friends-intelligence",
    sequence: 45,
    title: "慢慢吸,憋两秒,慢慢吐",
    titleEn: "Stress switch 4/5 · Breathe in slowly, hold two seconds, breathe out slowly",
    status: "published",
    publishedAt: "2026-11-18",
    language: "zh-Hans",
    durationSeconds: 128,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "紧张时呼吸又短又浅又急、全在上胸——电视剧主角拿起手机看到破产那条消息,就是这样。那是交感神经在踩油门;慢吸、憋两秒、慢吐、肚子鼓起来,是在踩刹车。",
    summary: "五个压力保护开关的第四条:呼吸系统。非常紧张、压力非常大的时候,呼吸会变得又短、又浅、又急,而且集中在上胸——想想电视剧里主角拿起手机看到一条消息(破产了、被劈腿了、被追杀了)的呼吸。这是因为情绪高涨时交感神经(sympathetic nervous system)非常兴奋:心跳加快、脸色发白、肾上腺素分泌、出汗,身体在为应对紧张做准备;交感神经过于兴奋,压力就会变得非常大。办法是有意识地启动副交感神经(parasympathetic nervous system),也就是那套「刹车」神经,通过呼吸来启动:慢慢地吸气,憋住一到两秒,再慢慢地吐出去;同时尽量不用上胸吸气,改用腹式呼吸——不让胸鼓起来,而是让肚子有一点点鼓起来的感觉。慢慢吸、憋一两秒、慢慢吐,重复几次,从神经生物学上真正让副交感神经兴奋起来,就不会那么情绪高涨、那么紧张;可以暂停视频试几次,会感受到心跳在减慢。片中的交感/副交感双卡、五开关锚表;B-roll 是看手机崩溃的人和出汗发白的脸。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-stress-switch-breath.mp4",
    aspect: "9:16",
    poster: "/videos/fi-stress-switch-breath/poster.jpg",
    captions: "/videos/fi-stress-switch-breath/captions.vtt",
    transcript: [
      "你有没有发现 每当我们非常紧张,压力非常大的时候,我们的呼吸会变得又短又浅又急,像这样,你可以想象一下电视剧中,那些主角拿起手机,看到一个信息,发现自己破产了,发现自己被劈腿了,发现自己被追杀了,各种各样的情况,他的呼吸一定是又短又浅又急,而且是集中在上胸,就是这种呼吸过程,这是因为我们在情绪高涨,压力过大的时候,我们的交感神经会非常兴奋,就是 sympathetic,nervous system,而交感神经,兴奋会让我们心跳加快,脸色发白 肾上腺素分泌 同时出汗,是让我们做好应对紧张的过程,而过于兴奋的交感神经,就会让我们的压力变得非常大,那怎么办呢,我们可以有意识地启动,自己的副交感神经,就是这一套刹车的神经,叫 parasympathetic,nervous system,具体通过呼吸的过程来,启动副交感神经,就是我们可以慢慢地吸气,然后憋住一到两秒,然后再慢慢地吐出去,同时尽量不要采用上胸,这种吸气的过程,可以采用腹式呼吸的过程,就是不让自己的胸鼓起来,而是让自己的肚子有,一点点鼓起来这种感觉,比如说慢慢地吸气,憋住一两秒钟,然后再慢慢地吐气,这个过程重复几次以后,就会从神经生物学上,真正地让你的副交感神经兴奋,就会不让你那么情绪高涨,让你不那么紧张,你可以试几次 可以先暂停,这个视频,采用几次腹式呼吸的过程,你会感受到自己的心跳,实际上是会减慢的,这就是第四个压力保护开关,呼吸系统",
    ],
    keyPoints: [
      "紧张时呼吸短、浅、急、集中在上胸——那是交感神经兴奋:心跳加快、脸色发白、肾上腺素、出汗,身体在备战。",
      "有意识地启动副交感神经(「刹车」):慢慢吸、憋一到两秒、慢慢吐,改用腹式呼吸,让肚子而不是胸鼓起来。",
      "重复几次,副交感神经真正兴奋起来,心跳减慢,人就不那么紧张;任何时候都能做。",
    ],
    platformCaption: "压力保护开关 4/5:呼吸系统。\n\n你有没有发现,非常紧张、压力非常大的时候,呼吸会变得又短、又浅、又急,而且集中在上胸?想想电视剧里的主角拿起手机看到一条消息——破产了、被劈腿了、被追杀了——呼吸一定是这样的。\n\n这是因为情绪高涨时交感神经(sympathetic nervous system)非常兴奋:心跳加快、脸色发白、肾上腺素分泌、出汗,是身体在为应对紧张做准备。交感神经过于兴奋,压力就会变得非常大。\n\n怎么办?有意识地启动副交感神经(parasympathetic nervous system),也就是那套「刹车」的神经。具体通过呼吸来启动:慢慢地吸气,憋住一到两秒,再慢慢地吐出去。同时尽量不要用上胸吸气,改用腹式呼吸——不让胸鼓起来,而是让肚子有一点点鼓起来的感觉。\n\n慢慢吸,憋一两秒,慢慢吐,重复几次,从神经生物学上真正地让副交感神经兴奋起来,你就不会那么情绪高涨、那么紧张。可以暂停视频试几次,你会感受到心跳实际上在减慢。\n\n上一条:表情。下一条:五感。\n\n#压力 #呼吸 #腹式呼吸 #副交感神经 #焦虑 #心理学 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "压力",
      "呼吸",
      "腹式呼吸",
      "副交感神经",
      "焦虑",
      "心理学",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-stress-switch-senses",
    series: "friends-intelligence",
    sequence: 46,
    title: "焦虑的时候,摸一下墙",
    titleEn: "Stress switch 5/5 · Five senses: hear one sound, touch the wall",
    status: "published",
    publishedAt: "2026-11-21",
    language: "zh-Hans",
    durationSeconds: 158,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "焦虑的时候大脑在想过去和未来,唯独没有在想现在。听一个声音、看一样东西、闻一下、摸一下墙——五感一开,大脑就回到这一秒。五个压力保护开关,最后一条。",
    summary: "五个压力保护开关的第五条:五感(sensory grounding)。大脑有两种运行模式:default network 和 active network。很焦虑的时候其实是 default network 占主导——在想未来、想过去,唯独没有想现在,人就容易陷入压力和焦虑;active network 占主导时,我们聚焦在此时此刻,不是今天,而是真正的这一秒。你可能有过那种瞬间:看着窗外的树叶在摇、和风煦日、时间静静流逝,好像一切被按下了暂停键——那就是 active network 在那一瞬间占了主导,所以可以有意识地启动它。做法是开启五感:先听一个声音(窗外的鸟叫),再看一样东西(摇动的树叶、红色的边缘、洒下的阳光),再闻一个气味(早上的咖啡杯),再摸一个东西(旁边的墙,凉凉的、有起伏的纹理)。视觉、听觉、嗅觉、触觉整个被启动,active network 更活跃,压一压 default network,也就压一压焦虑。片尾是五个开关的总表:视觉、眼部肌肉、表情、呼吸、五感——希望在艰难的时候你会想起其中一两条,花一两分钟做一下。真图:哈佛「走神的大脑」研究页、维基「默认模式网络」中文词条;片中的两网络双卡、五感步骤气泡、五开关总表片尾;摸墙那段是本人示范,不盖卡。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-stress-switch-senses.mp4",
    aspect: "9:16",
    poster: "/videos/fi-stress-switch-senses/poster.jpg",
    captions: "/videos/fi-stress-switch-senses/captions.vtt",
    transcript: [
      "第五个压力保护开关就是五感,也就是我们的听觉 嗅觉 触觉 视觉,这是因为大脑有两种网络,两种运行模式,一种叫Active Network,一种叫Default Network,当我们很焦虑的时候,实际上是,Default Network占主导,我们在想未来的事情,我们可能在想过去的事情,唯独没有想现在的事情,当Default Network,占主导的时候,人们就容易陷入,一种压力大或者焦虑的情绪,那么相反的 当,Active Network占主导的时候,我们就会focus 在现在,不是说今天,而是真正的此时此刻 这一秒,不知道大家有没有那种突然有,一瞬间看着窗外的树叶在摇动,然后和风煦日 有,一种时间静静流逝,好像一切都被按下了,暂停键那种感觉,那种感觉实际上,就是大脑的Active Network,在某一瞬间突然占了主导,所以说 我们就可以有意识地,让Active Network启动,让我们的焦虑下降,那具体怎么操作呢 很简单,开启你的五感,比如说我现在压力很大,那么我首先要听一个声音,比如说我刚才听到了窗外,好像有鸟叫,那这个情况下,你的听觉就已经启动,然后你可以看一个事情,比如说我现在看见,外面树叶在摇动,它的边缘是红色的,上边撒着阳光,那么你的视觉在被启动,然后你要闻一个气味,你可以focus一下,比如说我现在闻到了,一点咖啡的味道,可能是我今天早上喝的咖啡,那个杯子还没有收,然后你要摸一个东西,就是这种触觉,比如说我现在摸了一下旁边的墙,我感觉到它凉凉的,上面有这种起起伏伏的纹理,那么我们的触觉也就被启动,所以说这种视觉 听觉 嗅觉,触觉 整个被启动的过程,就是让我们的Active Network,变得更活跃一些,它就会压制一下,Default Network,也就是可以压制我们的焦虑程度,这就是第五个压力保护开关,学名叫sensory grounding,希望在那些艰难困苦的时候,你可能会想起其中一到两条,花一两分钟做一下,让你稍微好受一些 共勉",
    ],
    keyPoints: [
      "焦虑 = default network 占主导:大脑在想过去和未来,唯独没有想现在;active network 占主导时人聚焦在这一秒。",
      "有意识地启动 active network 的办法是开启五感:听一个声音、看一样东西、闻一个气味、摸一下墙(凉、有纹理)。",
      "五感一启动,active network 压住 default network,焦虑就降下来;这就是 sensory grounding。五个开关:视觉、眼部肌肉、表情、呼吸、五感。",
    ],
    platformCaption: "压力保护开关 5/5:五感。听觉、嗅觉、触觉、视觉。\n\n大脑有两种运行模式:一种叫 default network,一种叫 active network。我们很焦虑的时候,其实是 default network 占主导——在想未来的事、想过去的事,唯独没有想现在的事。这时人就容易陷入压力和焦虑。相反,当 active network 占主导时,我们会聚焦在此时此刻,不是今天,而是真正的这一秒。\n\n不知道你有没有过那种瞬间:看着窗外的树叶在摇动,和风煦日,时间静静流逝,好像一切都被按下了暂停键。那就是 active network 在某一瞬间占了主导。所以我们可以有意识地启动它,让焦虑下降。\n\n具体怎么做?很简单,开启你的五感。压力很大的时候:先听一个声音——窗外好像有鸟叫,听觉就启动了;再看一个东西——外面树叶在摇,边缘是红色的,洒着阳光,视觉启动了;再闻一个气味——我现在闻到一点咖啡味,早上的杯子还没收;再摸一个东西——摸一下旁边的墙,凉凉的,有起起伏伏的纹理,触觉也启动了。视觉、听觉、嗅觉、触觉整个被启动,active network 就更活跃,压一压 default network,也就压一压焦虑。学名叫 sensory grounding。\n\n连着拍了五条,讲了五个压力保护开关:视觉、眼部肌肉、表情、呼吸、五感。我把它们打在了片尾。希望在艰难困苦的时候,你会想起其中一两条,花一两分钟做一下,让自己稍微好受一些。共勉。\n\n#压力 #焦虑 #正念 #五感 #sensorygrounding #心理学 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "压力",
      "焦虑",
      "正念",
      "五感",
      "sensorygrounding",
      "心理学",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-resistant-starch",
    series: "friends-intelligence",
    sequence: 47,
    title: "煮熟放凉再吃,淀粉就变了",
    titleEn: "Resistant starch: cook it, cool it, and the starch changes",
    status: "published",
    publishedAt: "2026-11-26",
    language: "zh-Hans",
    durationSeconds: 193,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "淀粉是碳水,减肥要少吃——但有一种淀粉可以多吃一点:抗性淀粉。土豆、红薯、米饭,煮熟以后放凉再吃,淀粉就变了。",
    summary: "抗性淀粉,抗的是消化。普通淀粉大部分在小肠就被吸收;抗性淀粉能抵抗消化,一部分穿过小肠进入大肠,被大肠里的细菌代谢,产生丁酸(butyrate)——丁酸给其他细菌供能,也给大肠上皮细胞供能,活跃的上皮细胞能防止肠漏(leaky gut),从而提高免疫力。为什么能抗消化:把普通淀粉想成一条串着葡萄糖小球的链,消化酶像剪刀一样把它剪成小球,很快吸收;淀粉先加热会糊化(gelatinization),链被打散,再冷却会回生(retrogradation),重新凝聚成很坚固的结构,剪刀剪不开,于是直接进了大肠。生活里的做法:土豆、红薯、紫薯甚至米饭,正常蒸煮做熟(最好别油炸),放凉,甚至放冰箱第二天再吃。真图:英文维基 Resistant starch 词条、中文维基 丁酸词条、Healthline「煮熟放凉」页;片中的淀粉链与剪刀示意、加热—冷却两步图、大肠细菌示意,片尾是怎么吃三步。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-resistant-starch.mp4",
    aspect: "9:16",
    poster: "/videos/fi-resistant-starch/poster.jpg",
    captions: "/videos/fi-resistant-starch/captions.vtt",
    transcript: [
      "淀粉是碳水化合物,减肥的时候要少吃,但是有一种淀粉却,多吃无妨大有益处,这就是抗性淀粉,所谓抗性淀粉,抗的是消化,普通淀粉在摄入以后,大部分都会在小肠被吸收,但是抗性淀粉却可以阻抗吸收,会有一部分穿过小肠,进入大肠在大肠被吸收,这是很有好处的 为什么呢,这是因为抗性淀粉进入大肠以后,会被大肠里的细菌所代谢利用,产生一种叫,丁酸的物质 Butyrate,丁酸又可以为,大肠里的其他细菌供能,甚至可以为,我们大肠的上皮细胞来供能,我们知道活跃的大肠上皮细胞,是可以有效的防止肠漏,也就是Leaky Gut这种现象,从而提高我们的免疫力,所以说整体的过程就是,抗性淀粉可以阻抗消化进入大肠,为大肠里的细菌供能,从而提高我们的免疫力,那么为什么抗性淀粉,可以抗消化呢,我们可以用,一个形象的说法来解释,所谓普通淀粉,我们可以把它,理解为一个链状的结构,上面是一个一个的小球,每一个小球实际上,就是一个葡萄糖分子,当我们摄入普通淀粉以后,我们体内的消化酶,就像一把剪刀一样,咔嚓咔嚓 把这一条链都剪断,剪成一个一个的小球,就是一个一个的葡萄糖分子,那这些小球很快,就被我们的身体吸收,但是抗性淀粉却不一样,抗性淀粉,它生成的过程是淀粉先被加热,然后再冷却这个过程中生成的,那么淀粉在被加热的过程中,就会经历一种叫糊化的生化作用,就是这个gelatinization,这种糊化的生化作用,就会把一种链状的淀粉打散,也就是这个链的结构会变得,非常的散乱,在冷却的过程中,淀粉又会经历,一种叫做回生的生化作用,Retrogradation就会让这种,被打散的淀粉链 重新凝聚,就会变成一种很坚固的一种结构,那么这种坚固的结构,我们的消化酶就这把剪刀,就很难把它剪开,所以就是它可以阻抗吸收,直接进入到我们的大肠,那么具体到生活中,我们怎么才能得到抗性淀粉呢,其实非常简单 刚才我们说了,淀粉被加热再冷却,就可以产生抗性淀粉,那我们就拿一些富含淀粉的食物,比如土豆红薯紫薯甚至米饭,你就正常的把它蒸,正常的把它煮,正常的把它做熟,当然最好不要油炸,因为会有很多的油脂,然后你再把它放凉,甚至可以把它放到,冰箱里第二天再吃,就是这种煮土豆,再把它放凉的过程,你就得到了一份,富含抗性淀粉的食物,其实今天晚上我吃的主食,就是先煮熟又放凉的土豆,感觉还不错,希望小伙伴们也可以试一试",
    ],
    keyPoints: [
      "抗性淀粉抗的是消化:一部分穿过小肠进入大肠,被细菌代谢成丁酸,喂饱其他细菌和大肠上皮细胞,防肠漏、提高免疫力。",
      "淀粉加热会糊化(链被打散),冷却会回生(重新凝聚成坚固结构),消化酶这把剪刀剪不开,所以它能抗消化。",
      "做法:土豆、红薯、紫薯、米饭正常蒸煮做熟(别油炸),放凉,甚至放冰箱第二天再吃。",
    ],
    platformCaption: "淀粉是碳水,减肥的时候要少吃。但有一种淀粉可以多吃一点,还大有益处:抗性淀粉。抗的是「消化」。\n\n普通淀粉吃进去,大部分在小肠就被吸收了。抗性淀粉却能抵抗消化,一部分穿过小肠进入大肠,被大肠里的细菌代谢利用,产生丁酸(butyrate)。丁酸给大肠里的其他细菌供能,也给大肠的上皮细胞供能——活跃的上皮细胞能防止肠漏(leaky gut),从而提高免疫力。整个过程就是:抗消化 → 进入大肠 → 喂细菌 → 免疫力。\n\n为什么它能抗消化?把普通淀粉想成一条链,上面一个个小球,每个小球是一个葡萄糖分子。吃进去以后,消化酶像一把剪刀,咔嚓咔嚓把链剪成一个个小球,很快被身体吸收。抗性淀粉不一样:它是淀粉先加热、再冷却的过程中生成的。加热时有一种叫「糊化」(gelatinization)的作用,把链状结构打散;冷却时又有一种叫「回生」(retrogradation)的作用,让打散的链重新凝聚成一种很坚固的结构——消化酶这把剪刀很难剪开,于是它直接进了大肠。\n\n生活里怎么得到抗性淀粉?很简单:拿富含淀粉的食物——土豆、红薯、紫薯,甚至米饭——正常蒸、正常煮、正常做熟(最好别油炸,油脂太多),然后放凉,甚至放冰箱里第二天再吃。煮土豆再放凉,你就得到了一份富含抗性淀粉的主食。我今晚的主食就是先煮熟又放凉的土豆,感觉还不错,小伙伴们可以试一试。\n\n下一条:减肥的心态——一千顿饭。\n\n#抗性淀粉 #丁酸 #肠道健康 #减肥 #土豆 #碳水 #营养智慧 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "抗性淀粉",
      "丁酸",
      "肠道健康",
      "减肥",
      "土豆",
      "碳水",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fun-pepper-impossible",
    series: "fun",
    sequence: 1,
    title: "胡椒瓶：不可完成的任务",
    titleEn: "Pepper: Impossible",
    status: "published",
    publishedAt: "2026-11-29",
    language: "zh-Hans",
    durationSeconds: 46,
    hook: "任务很简单：往菜里撒点胡椒。",
    summary:
      "出去吃饭，想往菜里撒点胡椒，怎么摇都一粒不出来。回来把这段 15 秒的手机视频一帧一帧量了一遍，按谍战片的规格立了个案：孔多大，胡椒多大，摇了多少下，倒出来多少粒。片子里的数字都是从画面上实测的（比例尺按标准瓶盖直径 38 毫米算）。这是个玩笑，不是差评。",
    summaryEn:
      "In English: a pepper shaker at lunch that would not give up a single grain. Back home I measured the fifteen-second phone clip frame by frame and filed it as a spy thriller — the holes come out at about 1.6 mm, the cracked pepper inside at about 2.3 mm at its narrowest, none of the 37 grains sampled would fit, and sixteen shakes produced nothing. The numbers are measured from the footage (scale: a standard 38 mm lid). A joke, not a complaint.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fun-pepper-impossible.mp4",
    aspect: "9:16",
    poster: "/videos/fun-pepper-impossible/poster.jpg",
    /* no speech in this film — the record is the text on screen, in order */
    transcript: [
      "任务：往菜里撒点胡椒。目标锁定：胡椒瓶，数量 1，威胁未知。特工出手。",
      "测量。已识别颗粒 37 粒。胡椒颗粒，最窄 2.3 毫米。",
      "下一步：检查出口。比例尺：瓶盖直径 38 毫米。出口数量 13。出口孔径 1.6 毫米。",
      "通过性分析：2.3 ＞ 1.6，过不去。通过率 0.00 %。抽样 37 粒，能过 0 粒。",
      "特工决定：硬摇。数据已无视。已摇 16 下，倒出 0 粒。",
      "孔没堵，胡椒就在孔后面。（这粒：开摇前就在桌上。）",
      "停止摇动。桌面新增：0 粒。任务失败。",
      "鉴定结论：这瓶胡椒，完全【已涂黑】屁也倒不出来。",
      "不可能的任务：撒胡椒。拍摄期间，没有一粒胡椒离开瓶子。目标状态：完好无损。",
    ],
    keyPoints: ["2.3 毫米 ＞ 1.6 毫米。过不去。"],
    credits: [
      {
        label: "Music",
        text: "“Movement Proposition” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    /* the English edition of the film above: same cut, same sound, the
     * on-screen words in English (PEPPER_LANG=en in scripts/fun-pipeline) */
    slug: "fun-pepper-impossible-en",
    series: "fun",
    sequence: 1,
    editionOf: "fun-pepper-impossible",
    title: "Pepper: Impossible",
    status: "published",
    publishedAt: "2026-11-29",
    language: "en",
    durationSeconds: 46,
    hook: "The mission was simple: put some pepper on the food.",
    summary:
      "A pepper shaker at lunch that would not give up a single grain. Back home I measured the fifteen-second phone clip frame by frame and filed it as a spy thriller: how big the holes are, how big the pepper is, how many shakes, how many grains came out. Every number in the film is measured from the footage (scale: a standard 38 mm lid). A joke, not a complaint.",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fun-pepper-impossible-en.mp4",
    aspect: "9:16",
    poster: "/videos/fun-pepper-impossible-en/poster.jpg",
    /* no speech in this film — the record is the text on screen, in order */
    transcript: [
      "Mission: put pepper on the food. Expected difficulty: none. Target locked: pepper shaker, quantity 1, risk unknown. Agent moves in.",
      "Measure. Grains found: 37. Pepper grain, narrowest side: 2.3 mm.",
      "Next: inspect the exits. Scale: lid diameter = 38 mm. Exits found: 13. Exit hole: 1.6 mm.",
      "Pass-through analysis: 2.3 ＞ 1.6 — does not fit. Pass rate 0.00 %. 37 grains sampled, 0 fit.",
      "Shake it anyway. Agent override: data ignored. Shakes: 16. Pepper out: 0.",
      "Holes open. Pepper right there. (This crumb: already on the table before shake 01.)",
      "Cease shaking. New pepper on table: 0. Mission failed.",
      "Official finding: this shaker dispenses [redacted] bugger all.",
      "Pepper: Impossible. No pepper left the shaker during the making of this film. Target status: intact.",
    ],
    keyPoints: ["2.3 mm ＞ 1.6 mm. Does not fit."],
    credits: [
      {
        label: "Music",
        text: "“Movement Proposition” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    /* made by Hao himself with ChatGPT while out (2026-12-15) — not a desk
     * render; posted to 朋友圈 (this edition) and LinkedIn (the -en one) */
    slug: "fun-cube-chess",
    series: "fun",
    sequence: 2,
    title: "魔方和国际象棋，是相反的吗？",
    titleEn: "A Rubik's Cube and chess: opposites?",
    status: "published",
    publishedAt: "2026-12-15",
    language: "zh-Hans",
    durationSeconds: 120,
    hook: "一个越拧越收，一个越下越开。",
    summary:
      "出去玩的时候，没事用 ChatGPT 做了个小片子。三阶魔方有 43,252,003,274,489,856,000 种状态，每一种都是一格；拧一次，往中心走一步，从哪儿开始都走到同一个复原。国际象棋只有一个开局，每落一子就往外走一步，约 40 个回合的走法变化大约是 10¹²⁰（香农估算的数量级）。最后留一个问题：人生，更像魔方，还是国际象棋？",
    summaryEn:
      "In English: a short film I made with ChatGPT while out one day. A 3×3 Rubik's Cube has 43,252,003,274,489,856,000 possible states, each one a tile; every turn is a step inward, and every scramble ends at the same solved cube. Chess has one starting position, and every move is a step outward — about 10¹²⁰ possible lines of play over 40 full moves (Shannon's order-of-magnitude estimate). It ends on a question: is life more like a Rubik's Cube, or a game of chess?",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fun-cube-chess.mp4",
    aspect: "9:16",
    poster: "/videos/fun-cube-chess/poster.jpg",
    /* no speech in this film — the record is the text on screen, in order */
    transcript: [
      "魔方和国际象棋，是相反的吗？",
      "魔方有多少种状态？三阶魔方的合法状态：43,252,003,274,489,856,000 ≈ 4.33 × 10¹⁹。再放大一点：每一格，都是一个魔方。",
      "一格，一种打乱状态。拧一次，走一步。第 20 步，复原。",
      "换个起点：同一个终点。同样走了 20 步，还差 5 步。万千起点，一个终点。",
      "同一个开局。落一子，向外走一步（双方各走一次，计两手）。第 4 手，黑胜。第 7 手，白胜。一格，一种终局。",
      "如果再下一盘呢？才刚刚开始。棋局还在继续……第 401 手，将死。",
      "一个起点，万千终局：约 40 回合的走法变化，10¹²⁰（香农估算的数量级）。再放大一点：不同走法，也能走到同一局面。一格，一种终局。",
      "魔方，是从无数种可能，走向唯一的答案。象棋，是从唯一的开始，走向无数种可能。人生，更像魔方，还是国际象棋？",
    ],
    keyPoints: ["魔方：从无数种可能，走向唯一的答案。象棋：从唯一的开始，走向无数种可能。"],
    credits: [{ label: "Made with", text: "ChatGPT — by Hao" }],
  },
  {
    /* the English edition of the film above (Hao's LinkedIn cut): same film,
     * the on-screen words in English */
    slug: "fun-cube-chess-en",
    series: "fun",
    sequence: 2,
    editionOf: "fun-cube-chess",
    title: "A Rubik's Cube and chess: opposites?",
    status: "published",
    publishedAt: "2026-12-15",
    language: "en",
    durationSeconds: 120,
    hook: "One closes in with every turn. The other opens out with every move.",
    summary:
      "A short film I made with ChatGPT while out one day. A 3×3 Rubik's Cube has 43,252,003,274,489,856,000 possible states, each one a tile; every turn is a step inward, and every scramble ends at the same solved cube. Chess has one starting position, and every move is a step outward — about 10¹²⁰ possible lines of play over 40 full moves (Shannon's order-of-magnitude estimate). It ends on a question: is life more like a Rubik's Cube, or a game of chess?",
    videoUrl:
      "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fun-cube-chess-en.mp4",
    aspect: "9:16",
    poster: "/videos/fun-cube-chess-en/poster.jpg",
    /* no speech in this film — the record is the text on screen, in order */
    transcript: [
      "A Rubik's Cube and chess. Are they opposites?",
      "How many ways can a cube be arranged? Possible states of a 3 × 3 cube: 43,252,003,274,489,856,000 ≈ 4.33 × 10¹⁹. Look closer: a whole cube in every tile.",
      "One tile, one scramble. One turn, one step inward. Solved in 20 turns.",
      "A different scramble: the same destination. Both have taken 20 turns — five more turns. Many starts. One finish.",
      "One starting position. One move, one step outward (each turn by either player counts as one move). Black wins in 4 moves. White wins in 7 moves. One tile, one final position.",
      "What about a longer game? Just getting started. The game goes on… Checkmate on move 401.",
      "One start. Many endings: possible lines of play over 40 full moves, 10¹²⁰ (Shannon's order-of-magnitude estimate). Look closer: different paths can reach the same position. One tile, one final position.",
      "A cube begins in countless ways and ends with one answer. Chess begins in just one way and opens up countless possibilities. Is life more like a Rubik's Cube or a game of chess?",
    ],
    keyPoints: ["A cube begins in countless ways and ends with one answer. Chess begins in just one way and opens up countless possibilities."],
    credits: [{ label: "Made with", text: "ChatGPT — by Hao" }],
    linkedinPublishedUrl:
      "https://www.linkedin.com/feed/update/urn:li:activity:7538530007325982720/",
  },
  {
    slug: "fi-thousand-meals",
    series: "friends-intelligence",
    sequence: 48,
    title: "减肥不用天天纠结,吃够一千顿健康饭",
    titleEn: "The thousand-meal theory: stop agonising daily, eat a thousand healthy meals",
    status: "published",
    publishedAt: "2026-11-28",
    language: "zh-Hans",
    durationSeconds: 253,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "减肥最痛苦的不是不知道怎么做,而是信息太多。一千顿饭理论:一天三顿,一年差不多一千顿——健康地吃到第一千顿,你会真真正正地瘦下来。",
    summary: "在小红书搜「减肥」有上亿条结果:吃什么、不能吃什么、几点吃、怎么练、咖啡能不能喝……很多人被信息淹没,每天精细地调整明天该做什么,反而忘了最终要做到什么。减肥没那么复杂,最重要的是耐心。一千顿饭理论:一天三顿、一年三百多天,差不多一千顿;在一年的尺度上一直健康吃饭,吃到第一千顿,减肥就会成功,而且不是暴瘦又反弹的那种。一顿健康饭大家都知道:优质碳水(土豆、红薯、米饭、藜麦、燕麦)配蛋白质(鸡蛋、牛肉),再配量大一点、五颜六色的蔬菜,油和盐别太高。吃完一顿体重不会变——重要的是接着吃第二顿、第五百顿、第一千顿,到那时体质、体脂、睡眠、心态、能量都不一样了。这个理论还能阻止人因为一次小失败就放弃:忙了暴饮暴食、聚餐吃多、熬夜吃零食都很正常;已经吃了 405 顿健康饭,今天吃多了抹杀不了这 405 顿的功绩,第 406 顿明天再吃——止损,damage control。脑子里不是「我在减肥 / 我减肥失败了」的非黑即白,而是一个随时可以再往前推一格的进度条。真图:维基「溜溜球效应」词条、哈佛公共卫生学院「健康饮食餐盘」中文页;片中的一千顿算式、405 顿止损图、非黑即白对累积的对照,片尾是一条进度条。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-thousand-meals.mp4",
    aspect: "9:16",
    poster: "/videos/fi-thousand-meals/poster.jpg",
    captions: "/videos/fi-thousand-meals/captions.vtt",
    transcript: [
      "我知道很多小伙伴都在减肥,减肥的过程中,痛苦的不是不知道怎么做,而是信息实在太多了,比如说刚才我在小红书上,搜索一下减肥,差不多有一亿多个结果,每天要吃什么,每天不能吃什么,每天几点吃什么,每天要怎么锻炼,每天要怎么起床,每天要怎么睡觉,咖啡到底能不能喝,黑咖啡到底有没有好处,简直是数不胜数,有无穷多的信息,所以说很多人其实就是被这种,无穷多的信息给淹没了,每天都在精细的调整自己,到底应该明天做什么,以至于不知道自己最终,应该想做到什么样的目的,其实我觉得减肥没有那么复杂,最重要的事情其实是耐心,我今天就说一个一千顿饭的理论,希望可以给这些被信息,淹没了的小伙伴们一点提示,所谓一千顿饭就是如果,你可以健康的吃一千顿饭,那么你的减肥就一定会成功,为什么是一千顿呢,这是因为我们一天,差不多要吃三顿饭,那么一年有三百多天,差不多就是一千顿饭,也就是说 如果你可以在一年,这个尺度上一直健康吃饭,吃到第一千顿的时候,你减肥就会成功,而且是那种比较健康的成功,不是那种突然暴瘦,然后又体重反弹那种减肥,真真正正的瘦下来,那么具体来说 每一顿饭,我们都知道怎么吃好,比如说吃一些优质的碳水 土豆,红薯 甚至米饭 藜麦,燕麦都可以,然后再搭配一些蛋白质,比如说鸡蛋 比如说牛肉 各种肉,什么都可以,然后再吃一些量大一点的,五颜六色的蔬菜,可以抗氧化的蔬菜,比如说五份蔬菜配两份蛋白质,再配一份碳水化合物,油和盐不要太高,这就是一份很健康的餐,那这个我们都知道,吃完这一顿健康餐以后的话,我们的体重肯定没有什么变化,所以没有人可以因为,吃一顿健康饭就瘦下来,但是重要的是你要一直开始做,你要吃第二顿 第三顿 第五顿,第五百顿 第六百顿,第一千顿 当,你吃到第一千顿的时候,你会发现你的整个,人真的已经瘦下来了,你的体质是不一样的,你的体脂是不一样的,你的身体结构是不一样的,你的心态是不一样的,甚至包括你的睡眠,你的为人处事 你的心情,你的能量都是不一样的,那一千顿饭的理论还会,给大家带来一个好处,就是可以阻止我们那种,因为某一次小小的,失败而放弃的概率,很多时候我们会一下没有控制住,比如说最近非常忙,我们暴饮暴食了,或者说最近要和同事出去聚餐,我们一下吃了很多东西,或者一不小心熬夜了,我们晚上又吃了很多零食,这都很正常,但是很多减肥的小伙伴,就会因为这一两次,计划外的暴饮暴食,就整个放弃,然后又回到原点,又回到了以前瞎吃的这个过程,最后又胖起来 然后减肥失败,如果要是应用一千顿饭这种理论,你就可以说 我现在,已经吃了405顿健康饭,那么今天我暴饮暴食了 没有关系,因为我今天吃的很多,并不会抹杀我已经吃了,405顿健康饭的功绩,今天我没有吃第406顿健康饭,但是我明天可以 对吧,就要止损 这是,一个damage control的过程,所以说你脑子里,不是一个非黑即白的,我正在减肥,我减肥失败了,不是这种过程,而是你是一个累积的过程,你今天没有吃第406顿,明天可以继续,你随时都可以继续,把这个一千的进度条,再往前push,再往前走 那用这种心态,我们就可以给自己更多的空间,让自己可以在减肥,这条路上走下去,所以说今天就希望用,这一个一千顿饭的理论,让大家有一个良好的心态",
    ],
    keyPoints: [
      "减肥的难处是信息太多;真正要紧的是耐心。一天三顿、一年差不多一千顿,健康地吃到第一千顿,人会真的瘦下来,不是暴瘦又反弹。",
      "一顿健康饭:优质碳水 + 蛋白质 + 量大一点、五颜六色的蔬菜,油盐别太高。一顿改变不了体重,要紧的是一直吃下去。",
      "把减肥当成累积的进度条而不是非黑即白:已经吃了 405 顿,今天暴饮暴食抹杀不了它们,第 406 顿明天再吃——止损。",
    ],
    platformCaption: "减肥最痛苦的不是不知道怎么做,而是信息太多。在小红书搜「减肥」,上亿条结果:每天吃什么、不能吃什么、几点吃、怎么练、怎么起床、怎么睡觉、咖啡能不能喝……很多人就是被这种信息淹没了,每天精细地调整明天该做什么,反而忘了自己到底要做到什么。\n\n我觉得减肥没那么复杂,最重要的是耐心。今天说一个「一千顿饭理论」:如果你能健康地吃一千顿饭,减肥就一定会成功。为什么是一千顿?一天 3 顿,一年 365 天,差不多就是 1000 顿——在一年的尺度上一直健康吃饭,吃到第一千顿的时候,你会真真正正地瘦下来,不是突然暴瘦又反弹的那种。\n\n一顿健康饭我们其实都知道:优质碳水(土豆、红薯、米饭、藜麦、燕麦)+ 蛋白质(鸡蛋、牛肉、各种肉)+ 量大一点、五颜六色的蔬菜,大概五分蔬菜、两分蛋白质、一分碳水,油和盐别太多。吃完这一顿,体重肯定没变化——没有人能靠一顿健康饭瘦下来。重要的是接着吃第二顿、第三顿、第五百顿、第一千顿。吃到第一千顿,你的体质、体脂、睡眠、心态、能量都不一样了。\n\n这个理论还有一个好处:它能阻止你因为一次小小的失败就放弃。最近太忙暴饮暴食了、和同事聚餐吃多了、熬夜又吃了零食——都很正常。可很多减肥的小伙伴就因为这一两次计划外的暴食整个放弃,回到原点,又胖回去。用一千顿饭的心态,你可以说:我已经吃了 405 顿健康饭,今天吃多了没关系,它抹杀不了 405 顿的功绩;今天没吃第 406 顿,明天可以。止损,damage control。脑子里不是「我在减肥 / 我减肥失败了」的非黑即白,而是一个累积的进度条,随时都可以再往前推一格。\n\n希望这个一千顿饭的理论,能给被信息淹没的小伙伴一个好一点的心态。你现在吃到第几顿了?\n\n#减肥 #减肥心态 #一千顿饭 #健康饮食 #暴饮暴食 #体重反弹 #营养智慧 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "减肥",
      "减肥心态",
      "一千顿饭",
      "健康饮食",
      "暴饮暴食",
      "体重反弹",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-lower-friction",
    series: "friends-intelligence",
    sequence: 49,
    title: "想跑步却起不来?今晚先做这件事",
    titleEn: "Can't get up for the run? Lower the friction the night before",
    status: "published",
    publishedAt: "2026-12-05",
    language: "zh-Hans",
    durationSeconds: 242,
    topic: "运动智慧 · Exercise Intelligence",
    hook: "计划好明天早上去跑步,第二天却在床上滚来滚去,到了晚上又后悔。一个绝招:头天晚上把所有东西备好,再在脑子里把从睁眼到出门的过程过几遍。",
    summary: "很多人头天计划晨跑,第二天赖床没去,晚上又后悔荒废了一天。绝招是头天晚上把从睁眼到出门需要的一切都准备好——袜子、衣服、牙刷、牙膏、钥匙放哪、出门怎么走——再闭上眼睛把步骤过几遍:穿衣服、穿鞋、刷牙、拿钥匙、出门左拐、到小操场跑两圈、回家。第二天睁眼照着做,就真的出去了。原理是大脑做事之前在后台默默计算阻力:赖床并不是怕跑步有多喘多累,而是出门前短短十几分钟里要做太多决定——袜子在哪、穿哪件、短裤还是长裤、外面冷不冷、去哪跑、左拐还是右拐——大脑一算,阻力太强,干脆不去了。头天晚上备好、过一遍,就是把这部分阻力降下来。两个小故事:菲尔普斯的教练让他把比赛的整个过程在脑子里完完全全地走很多遍,比赛之外的阻力降到最低,大脑就能全放在技术动作上;《Atomic Habits》里讲,想养成去健身房的习惯,先只练「到场」——到了点拿钥匙出门、刷卡进门、待一会儿就回家,每天重复,等「去」的阻力没了,真正要面对的就只剩健身本身。真图:美国国家癌症研究所的「执行意图」综述页、Entrepreneur 的菲尔普斯报道、jamesclear.com 的书页、GMA 关于每天只去五分钟健身房的报道;片中的阻力示意图、早上现想对昨晚备好的对照、第一周只去不练的时间线,片尾是今晚三步。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-lower-friction.mp4",
    aspect: "9:16",
    poster: "/videos/fi-lower-friction/poster.jpg",
    captions: "/videos/fi-lower-friction/captions.vtt",
    transcript: [
      "我听过很多小伙伴们抱怨,说今天计划明天早上想去跑步,但是到了第二天早上,在床上滚来滚去,然后有点懒就没去,然后到了晚上的时候又后悔,说又荒废了一天,我今天就给大家分享一个绝招,让你明天早上肯定可以去跑步,克服这个阻力,那这个绝招就是,你如果明天早上想去跑步,今天晚上,你就把所有的东西都准备好,从你一睁眼到你出去跑步,所有需要的东西,比如说袜子 衣服 牙刷,甚至牙膏 钥匙在哪 出门怎么走,全都准备好,然后再在脑子里,把你所有要做的事情都想好,比如说我要去哪跑步,我睁眼以后的话,先穿衣服 再穿鞋,然后去刷牙 然后拿起钥匙,钥匙在那个地方摆好,然后出门 出门以后向左拐,拐完以后跑到那个小操场 跑两圈,然后回家 在脑子里闭上眼睛,把这些事情过几遍,你想好了以后 明天早上睁眼以后,就可以按照这个计划来做,那你就会发现自己,真的出去跑步了,那为什么这么做有用呢,这其实是有脑科学的原理,我们的大脑干什么事情的时候,它是在后面默默地计算阻力的,我们出去跑步 然后有点懒,没有去这个整个过程,并不是因为跑步本身有多累,你仔细想一下,早上起来在床上滚来滚去的时候,你是因为怕跑步很喘很难受,出大汗那种痛苦吗,其实你并没有,实际上是因为很多情况下,出去跑步这个过程,在短短的几分钟,或者十几分钟之内,你要做太多的决策 对吧,袜子在什么地方,衣服要穿哪个,我是穿短裤还是穿长裤,外边天气会不会冷,我已经很久没有跑步了,我都不知道应该去哪跑,我出门是向左拐还是向右拐,我是去小公园还是去街上,短短的十几分钟之内,你要做这么多决策,大脑就说这个阻力太强了,我干脆就不去了 烦死,那么我们晚上,把这些事情都准备好,在脑子里过一下这个过程,就是降低了这个阻力,我可以讲两个小故事,都是跟大脑计算阻力相关的,一个就是游泳名将菲尔普斯,他的教练就跟他说,你每一次比赛的时候,之前都要把你从开始热身,开始换衣服到热身,到回到休息这个泳池,然后在最后参加比赛,整个过程在脑子里,完完全全地走,要走好多好多遍,就是你热身先要什么动作,然后要游多少米,然后再回到池子里,然后出场 然后听人介绍,然后开始比赛 比赛完了以后结束,你在脑子里不断地过这些事情,那这样就可以把比赛之外的,所有阻力减小到最低,你大脑就不需要想这些事情,就完全可以注重在技术动作,那这样就可以提高一些成绩,第二个小故事,就是Atomic Habits,这本书里面写的,如果要是有人想去健身房,最开始的时候没有这种习惯,那他就建议大家在第一周的时候,每天你挑你想去健身房的时间,去健身房 但是不用锻炼,你不用健身,去了以后在那坐一分钟,比如说你下午五点想去健身,那你就五点拿钥匙,开车或者坐公交汽车,到了健身房 刷卡 打开门,坐到那个休息区坐一分钟,抬脚回家 每天重复,重复五次或者重复七次一周,这样你就把除了健身以外的阻力,全都练习好了,那么下一周你真正去健身的时候,这部分阻力大脑中就没有了,你真正面对的阻力就是健身本身,所以说就极大地增加了,你去健身的概率,那么今天我就把,这个小妙招分享给大家,如果你明天早上想去跑步,今天晚上鞋袜子准备好,脑中过几遍,从睁眼一直到出去跑的过程,你明天早上一定可以 祝你成功",
    ],
    keyPoints: [
      "早上不去跑步,多半不是怕累,而是出门前十几分钟里要做的决定太多;大脑在后台算阻力,阻力太强就干脆不去。",
      "头天晚上把袜子、衣服、鞋、牙刷、钥匙和路线都备好,再闭眼把从睁眼到出门的过程过几遍,第二天照着做。",
      "菲尔普斯在脑子里把整场比赛走很多遍;养成去健身房的习惯,先只练「到场」——等路上的阻力没了,只剩健身本身。",
    ],
    platformCaption: "很多小伙伴跟我抱怨:头天计划好明天早上去跑步,结果第二天在床上滚来滚去,有点懒就没去,到了晚上又后悔,说又荒废了一天。今天分享一个绝招,让你明天早上肯定能出门。\n\n绝招就是:头天晚上把所有东西都准备好。从一睁眼到出门跑步需要的一切——袜子、衣服、牙刷、牙膏、钥匙放在哪、出门怎么走。然后在脑子里把要做的事过几遍:睁眼先穿衣服,再穿鞋,去刷牙,拿起钥匙,出门左拐,跑到小操场,跑两圈,回家。闭上眼睛过几遍,第二天睁眼照着做,你会发现自己真的出去跑步了。\n\n为什么有用?大脑做事之前,会在后台默默计算阻力。早上赖床,并不是怕跑步有多喘、多累——仔细想想,你并没有在怕那个。真正的阻力是:出门前短短十几分钟里要做太多决定——袜子在哪、穿哪件、短裤还是长裤、外面冷不冷、去哪跑、左拐还是右拐、公园还是街上……大脑一算:阻力太强,干脆不去了。头天晚上备好、过一遍,就是把这部分阻力降下来。\n\n讲两个小故事。游泳名将菲尔普斯,教练让他把比赛的整个过程在脑子里完完全全地走很多遍:怎么热身、游多少米、回到池子、出场、听介绍、开始比赛。比赛之外的阻力降到最低,大脑就可以全放在技术动作上。\n\n《Atomic Habits》(掌控习惯)里也有类似的思路:想养成去健身房的习惯,第一周先别练——到了点就拿钥匙出门,到健身房刷卡进门,待几分钟就回家,每天重复。等「去」这件事的阻力练没了,下一周真正面对的,就只剩健身本身。\n\n所以,如果你明天早上想去跑步:今晚把鞋和袜子摆好,在脑子里把从睁眼到跑出门的过程过几遍。祝你成功。\n\n#跑步 #晨跑 #习惯养成 #自律 #拖延 #运动 #AtomicHabits #运动智慧 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "跑步",
      "晨跑",
      "习惯养成",
      "自律",
      "拖延",
      "运动",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-dealing-dwelling",
    series: "friends-intelligence",
    sequence: 50,
    title: "焦虑放不下?先分清你在用哪个D",
    titleEn: "Dealing or dwelling: which D are you in?",
    status: "published",
    publishedAt: "2026-12-10",
    language: "zh-Hans",
    durationSeconds: 149,
    topic: "认知与情绪 · Mind & Emotion",
    hook: "焦虑、放不下,什么事总在脑子里挂着?同一件事有两种想法:Dealing 是在处理,Dwelling 是瞎琢磨。分清你在用哪个 D,焦虑会下降一点。",
    summary: "两个 D:Dealing 是脑子在处理这件事,Dwelling——随便翻译一下——就是瞎琢磨。拿「公司有风吹草动,我可能被裁员」举例。Dealing 是在分析这件事本身:如果被裁,家里有多少应急资金?三个月、六个月、九个月不工作,家里的财务状况是什么样?健康情况怎么样?可以去找谁,开始准备下一份工作?是在算账、在想朋友,都是真正可以做的事——能导出一个具体行动的,就是 Dealing。Dwelling 是反复地想,却没有逼自己做一个行动,只是在处理信息、空转,像电脑的风扇在空转,没有产出:要被裁了怎么办?有没有信号?万一裁了怎么办?万一九个月还找不到工作怎么办?万一他不理我怎么办?万一面试不会做、初试过不了、二试过不了怎么办?这是在脑子里反复咀嚼(rumination),没有导出一个合适的行动。想让压力小一点,就问自己现在在哪个 D:在 Dealing 就继续,在 Dwelling 就停。真图:英文维基 Rumination (psychology) 词条;片中的两个 D 双卡、七个「怎么办」气泡、同一件事两个 D 的对照图,片尾是那句自问。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-dealing-dwelling.mp4",
    aspect: "9:16",
    poster: "/videos/fi-dealing-dwelling/poster.jpg",
    captions: "/videos/fi-dealing-dwelling/captions.vtt",
    transcript: [
      "我看有的小伙伴说自己焦虑,放不下 放不开,什么事情总是在脑子里挂着,所以比较痛苦,那我今天就给大家,分享一个D and D的理论,两个D 你看看你在用哪一个,用对了以后的话,你的焦虑会下降一点,第一个D叫Dealing,就是你的脑子在处理这件事情,第二个D叫Dwelling,就是你在瞎琢磨,我就随便瞎翻译一下,就是瞎琢磨,那这两个D有什么区别,Dealing就是说,你在分析这件事情本身,比如说 好像最近公司有风吹草动,那么我可能要被裁员,这是一个很麻烦的事情,那Dealing的过程,你可能就在想 如果我要被裁了,那么我们家里有多少的应急资金,如果我在未来的三个月 六个月,九个月不工作,那我们家庭的,财务状况是什么样子,我的健康情况怎么样,或者说我可以去找谁,开始准备下一份工作,那这个就是很好,就是你脑子是在处理这件,要被裁员的可能性的这种信息,然后你是有一个Action,你是在算账 你是在想朋友,这些事情都是真正可以做的,也就是说 真正可以导出,一个具体行动的事情,就是Dealing 这是不错的,那么相反的,Dwelling呢,另外一个D呢,就是你在反复地想这件事情,但是没有强迫自己做一个行动,你只是在处理信息 空转,就像电脑这个风扇在空转,没有产出这种过程,还是以说我可能被裁员这种例子,我可能被裁员,那Dwelling就是什么呢 哎呀,如果要被裁了怎么办呢,那现在有没有,什么信号是我被裁呢,我也不知道 对吧,因为裁员都是突然就来的,我也不知道会不会被裁,万一裁了我怎么办呢,我家里有这些钱,万一要是三个月 六个月,九个月之后,我还找不到工作怎么办呢,我去找那个谁跟他说一下,万一他要不理我怎么办呢,我去跟他说完以后的话,他要是给我发面试的机会,万一我要不会做,我要过不了初试怎么办呢,我要过不了二试怎么办呢,那面试我要准备不好怎么办,这些事情就进入了,Dwelling的过程,你是在脑子里反复地 咀嚼,rumination ruminate,就是咀嚼这些信息,但是没有导出一个合适的行动,所以说如果想让自己压力小一点,你就想一下 我现在是在哪个D,如果你是在Dealing,那你就继续,如果你在Dwelling,那你就停止",
    ],
    keyPoints: [
      "同一件事有两种想法:Dealing 是在处理,Dwelling 是瞎琢磨。",
      "能导出一个具体行动的是 Dealing:算账、查健康、想可以找谁;反复问「万一…怎么办」却没有行动的是 Dwelling,像风扇空转。",
      "焦虑的时候问自己在哪个 D:在 Dealing 就继续,在 Dwelling 就停。",
    ],
    platformCaption: "有的小伙伴说自己焦虑,放不下、放不开,什么事情总在脑子里挂着,很痛苦。今天分享一个「D and D」:两个 D,看看你在用哪一个。用对了,焦虑会下降一点。\n\n第一个 D 叫 Dealing——你的脑子在处理这件事。第二个 D 叫 Dwelling——我随便翻译一下,就是瞎琢磨。\n\n区别在哪?比如最近公司有风吹草动,我可能要被裁员。Dealing 是在分析这件事本身:如果被裁了,家里有多少应急资金?未来三个月、六个月、九个月不工作,家里的财务状况是什么样?我的健康情况怎么样?可以去找谁,开始准备下一份工作?你是在算账,在想朋友——这些都是真正可以做的事。能导出一个具体行动的,就是 Dealing。\n\nDwelling 是反复地想,却没有逼自己做一个行动,只是在空转,像电脑的风扇在空转,没有产出。还是被裁员这个例子:哎呀,要被裁了怎么办?有没有信号?我也不知道。万一裁了怎么办?万一三个月、六个月、九个月还找不到工作怎么办?我去找那个谁,万一他不理我怎么办?给了面试机会,万一我不会做怎么办?初试过不了怎么办?二试过不了怎么办?……这就进入了 Dwelling:在脑子里反复咀嚼(rumination),却没有导出一个合适的行动。\n\n所以想让自己压力小一点,就想一下:我现在在哪个 D?在 Dealing,就继续;在 Dwelling,就停。\n\n#焦虑 #内耗 #反刍思维 #裁员 #情绪管理 #心理学 #认知与情绪 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "焦虑",
      "内耗",
      "反刍思维",
      "裁员",
      "情绪管理",
      "心理学",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-dont-wash-chicken",
    series: "friends-intelligence",
    sequence: 51,
    title: "生鸡肉别洗,越洗越脏",
    titleEn: "Don't wash raw chicken: rinsing spreads it",
    status: "published",
    publishedAt: "2026-12-14",
    language: "zh-Hans",
    durationSeconds: 145,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "有一种食材你不要洗,越洗越脏,越洗越增加你拉肚子的风险——就是鸡肉。水杀不死细菌,冲洗只会把它溅到案板和灶台上。",
    summary: "生鸡肉很容易带沙门氏杆菌。它进了人体会引起急性肠胃炎:腹痛、腹泻、呕吐,甚至发烧,通常要拖四到七天;家里的小孩和老人身体弱一些,症状可能更重。那为什么不能洗?洗肉的过程并不会让细菌减少或灭活——水对细菌没有什么伤害;但冲洗会形成很多带着细菌的小水滴到处飞溅,溅到案板上、灶台上。之后这块案板或灶台要是处理了不再加热的食材,就有了感染的风险。这有个专门的名字:交叉污染(cross contamination),是厨房、尤其是专业厨房一定要避免的事。澳大利亚官方的建议是:正规超市买回来的肉不用洗,直接加热——烤、煮、蒸、炸都行,只要最后加热到要求的温度就安全;鸡肉最核心的地方到 75°C,就能杀灭沙门氏杆菌。Hao 家里有一根几块钱的食物探针,每次做完鸡肉扎到鸡腿或鸡胸最深的地方,过了 75°C 就知道安全了;温度也别太高,太高口感会变干(和失水有关,以后单讲)。真图:澳大利亚食品安全信息委员会 2012 年关于别洗生鸡的新闻稿、澳新食品标准局 Food safety basics 页上「不要洗生鸡肉」和「做到 75°C」两处;片中两段自绘动画:关灯后紫外灯下的厨房(洗鸡肉溅出的水滴落在案板、灶台、水果和手机上)和探针测温(过 75°C 变绿),片尾是「别洗 ✗ · 做熟 ✓」。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-dont-wash-chicken.mp4",
    aspect: "9:16",
    poster: "/videos/fi-dont-wash-chicken/poster.jpg",
    captions: "/videos/fi-dont-wash-chicken/captions.vtt",
    transcript: [
      "有一种食材你不要洗 越洗越脏,越洗越增加你拉肚子的风险,这种食材就是鸡肉",
      "为什么说鸡肉越洗越脏呢,这是因为鸡肉非常容易,受到沙门氏杆菌的污染,那沙门氏杆菌进入人体,以后会对我们造成什么伤害呢,它可以造成急性肠胃炎,可以造成腹痛 腹泻,呕吐甚至会发烧,通常周期很长,甚至有四到七天,尤其是家里有小孩子的朋友,或者是有老人的朋友,他们的身体可能更弱一些,所以说如果要是受到,沙门氏杆菌的侵袭,可能症状会更严重一些",
      "那为什么鸡肉不能洗呢,如果要洗的话 为什么会增加,沙门氏杆菌的危险,其实我们洗肉的过程,并不会让细菌减少,或者是让细菌灭活,因为水其实对细菌没有什么伤害,但是你洗的过程中就会形成,很多含有细菌的小水滴到处飞溅,可能会溅到你的案板上,可能会溅到你的灶台上,那以后你这个案板或者灶台,如果要是处理了,不会去加热的食材的话,这就会造成了感染的风险,其实还有一个学术名词,专门描述这种现象,叫做 cross contamination,就是交叉污染,这是一个在厨房,尤其是专业厨房,一定要注意避免的一种现象",
      "其实澳大利亚政府,建议大家处理肉的方式,只要是从超市正规买回来的肉,就不用洗,直接加热,不管你是用烤 煮 蒸 炸,什么样的方式,只要保证肉最后加热的温度,达到了要求的温度,那么它就是安全的,比如说鸡肉 它最核心的温度,如果能达到75度,那么就可以保证,杀灭沙门氏杆菌,比如说我家就有一根食物的探针,几块钱 每次做完鸡肉以后的话,我就把它扎到鸡腿,或者是鸡胸最深的,最里边的那个部分,然后一看它的温度超过75度,甚至有时候超过78度,那我就知道它是安全的了,当然你温度不能太高,如果太高以后的话,它的口感会变差,会变得很干,那这个跟失水有关,以后我们可以再拍一条单独讲",
      "所以说如果你身边有那种,特别愿意把肉洗得非常干净的,朋友或同事,你可以把这条转给他,告诉他更重要的不是把它洗干净,而是要把它加热到合适的温度,同时避免这种小水珠的到处飞溅",
    ],
    keyPoints: [
      "生鸡肉容易带沙门氏杆菌;进了人体会引起急性肠胃炎——腹痛、腹泻、呕吐甚至发烧,通常拖四到七天,小孩和老人可能更重。",
      "水杀不死细菌;冲洗只会让带菌的小水滴溅到案板和灶台上,再碰到不加热就吃的东西,就是交叉污染(cross contamination)。",
      "正规超市买回来的肉不用洗,直接做熟:最厚的地方到 75°C 就安全,一根几块钱的食物探针就能量。",
    ],
    platformCaption: "有一种食材你不要洗,越洗越脏,越洗越增加你拉肚子的风险——就是鸡肉。\n\n生鸡肉很容易带沙门氏杆菌。澳新食品标准局的抽检里,22% 的生鸡带着它。它进了人体,会引起急性肠胃炎:腹痛、腹泻、呕吐,甚至发烧,通常要拖 4 到 7 天。家里有小孩和老人的,症状可能更重。\n\n那为什么不能洗?水其实杀不死细菌。但你冲洗的时候,会溅出很多带着细菌的小水滴,落在案板上、灶台上。之后这块案板要是再放不加热就吃的东西,比如沙拉、水果,细菌就跟着进嘴了。这有个专门的名字:交叉污染(cross contamination)。\n\n澳大利亚官方的建议很简单:正规超市买回来的肉不用洗,直接做熟。烤、煮、蒸、炸都行,只要最厚的地方到 75°C,沙门氏杆菌就被杀灭了。我家有一根几块钱的食物探针,每次做完鸡肉往鸡腿最厚的地方一扎,过了 75°C 就放心。\n\n身边要是有特别爱把肉洗得干干净净的朋友,把这条转给他:重要的不是洗干净,是做熟,还有别让水滴到处溅。\n\n#鸡肉 #食品安全 #厨房小知识 #做饭 #沙门氏菌 #交叉污染 #营养智慧 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "鸡肉",
      "食品安全",
      "厨房小知识",
      "做饭",
      "沙门氏菌",
      "交叉污染",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
  },
  {
    slug: "fi-spice-bottle",
    series: "friends-intelligence",
    sequence: 52,
    title: "厨房最脏的地方,是调料瓶",
    titleEn: "The dirtiest thing in your kitchen is the spice bottle",
    status: "published",
    publishedAt: "2027-01-02",
    language: "zh-Hans",
    durationSeconds: 174,
    topic: "营养智慧 · Nutrition Intelligence",
    hook: "灶台擦了,台面擦了,抽油烟机都一尘不染。其实厨房里有一个地方沾满了细菌,你可能一直忽略了:调料瓶。",
    summary: "做葱爆牛肉的时候,牛肉用调料抓匀,马上下热锅爆炒,炒的过程中就得加酱油、加醋——这时候大概率没有时间用香皂认认真真洗 20 秒手,最多冲一下。手上的生肉细菌就这么沾到了酱油瓶、醋瓶、胡椒瓶上。牛肉没问题,大火一炒高温就消毒了;调料瓶没有消毒,活的细菌留在上面。等牛肉炒完再拍个黄瓜,拿起醋瓶往上加,细菌就通过瓶子到手、再到黄瓜上,家里的老人和小孩抵抗力低一些,更容易闹肚子。美国一项研究请了 371 个人到实验厨房正常做一顿饭,做完检测哪里被污染:大多数表面不超过 20%,调料瓶是 48%,差不多两个人里就有一个(片中口播说台面 20%,原文的说法是大多数表面不超过 20%)。两个办法:擦厨房的时候别忘了擦一下瓶子;做饭前把葱、牛肉、蒜、辣椒都切好放进小碗,酱油和醋也倒进小碟子,一次备齐,然后认真洗一次手,之后手不再碰生肉,怎么用调料都不怕。真图:罗格斯大学 2022 年的新闻稿(研究发表在 Journal of Food Protection,美国农业部食品安全检验局委托)。这一集几乎全是实拍的厨房镜头:抓肉、切葱、爆炒、灶边拿调料、洗手、备菜。",
    videoUrl: "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fi-spice-bottle.mp4",
    aspect: "9:16",
    poster: "/videos/fi-spice-bottle/poster.jpg",
    captions: "/videos/fi-spice-bottle/captions.vtt",
    transcript: [
      "厨房收拾到什么程度才算干净呢,灶台擦干净,台面擦干净,甚至抽烟机都擦得一尘不染,是不是就算干净呢,其实有一个地方上面沾满了细菌,你可能一直都忽略掉了,那就是调料瓶 像酱油瓶 醋瓶,胡椒瓶这些",
      "你可以想一下上次你做饭,比如说葱爆牛肉,我们把牛肉用各种调料抓匀,然后马上搁到热锅里爆炒,在炒的过程中马上就得加入酱油,甚至要加点醋 比如锅边醋比较香,那这个过程大概率,你是没有时间洗手的,你想象一下,几乎没有可能在爆炒的过程中,去用香皂或者洗手液,认认真真地洗20秒手,就算洗手最多也就是用水冲一下,那这个过程我们手上,就沾满了生肉的细菌,那么在拿调料瓶的过程中,手上的细菌就会沾到调料瓶上面",
      "牛肉没问题,因为你用大火爆炒,高温的话可以消毒,但是这些调料瓶你没有消毒啊,所以说活的细菌就还残留在上面,牛肉炒完了你想做一个凉菜,比如说拍个黄瓜,那么黄瓜本身是干净的,但是你又拿起醋往上加,牛肉上的细菌就通过调料瓶,沾到了你的手上,然后就有可能沾到黄瓜上,最后可能就会让家里人闹肚子,尤其是老人和小孩,抵抗力比较低一些",
      "其实这个问题,美国一个科研机构曾经做过研究,他们邀请了371个人,到他们的实验厨房来做饭,就是正常做,然后就检测,这371个人做完饭以后,整个厨房上边哪里有细菌,那最后检测的结果就显示,20%的人做完饭以后,在厨房的台面上留下了细菌,也就是说大约五个人里头,有一个人最后厨房台面是脏的,但是调料瓶上这个比例高达48%,也就是说几乎有两个人做完饭,就有一个人,在调料瓶上留下了细菌,那这个比例可以充分说明,调料瓶其实比我们,经常擦的厨房台面,还要再脏一些,所以说我们要在擦厨房的时候,不要忘了擦一下我们的瓶子",
      "还有一个小窍门,可以避免这种交叉污染,具体来说就是在做饭的时候,我们尽量把每一样食材都准备好,就还是以葱爆牛肉为例,我们可以把葱 牛肉,如果你要愿意加蒜 辣椒,都切好放到小碗里,然后甚至连酱油 醋这些,都可以放到小碟子里,一次准备好,准备完了以后,我们就可以认认真真地洗一次手,然后我们就不会,再去碰生肉这些东西,那手上自然也就没有细菌了,你整个大火爆炒的过程中,手上一直是没有这些生肉细菌的,那么你不管怎么去用调料,都大大降低了交叉感染的几率",
      "现在澳大利亚正是夏天,正是各种细菌污染的高发季,把这个小窍门分享给大家,希望大家今年夏天可以少闹肚子",
    ],
    keyPoints: [
      "炒菜时摸过生肉的手来不及认真洗,一拿酱油瓶、醋瓶、胡椒瓶,细菌就留在瓶子上;肉会被大火消毒,瓶子不会。",
      "美国一项 371 人的厨房研究里,大多数表面的污染不超过 20%,调料瓶是 48%。",
      "擦厨房时顺手擦瓶子;做饭前把菜和调料一次备齐,认真洗一次手再炒。",
    ],
    platformCaption: "厨房收拾到什么程度才算干净?灶台擦了,台面擦了,抽油烟机都擦得一尘不染。其实有一个地方沾满了细菌,你可能一直忽略了:调料瓶。\n\n想一下上次做葱爆牛肉。牛肉用调料抓匀,马上下热锅爆炒,炒的时候就得加酱油、加醋。这个过程你大概率没有时间认认真真洗 20 秒手,最多冲一下。手上的生肉细菌,就这么沾到了酱油瓶、醋瓶、胡椒瓶上。\n\n牛肉没问题,大火一炒就消毒了。可是调料瓶没有消毒。等你再拍个黄瓜,拿起醋瓶往上倒,细菌就从瓶子到手,再到黄瓜上。老人和小孩抵抗力低,更容易闹肚子。\n\n美国有个研究请了 371 个人到实验厨房正常做一顿饭,做完检测哪里被污染了。大多数地方不超过 20%,调料瓶是 48%,差不多两个人里就有一个。\n\n两个办法:擦厨房的时候,顺手把瓶子也擦一遍。还有一个小窍门,做饭前把葱、肉、蒜都切好放进小碗,酱油和醋也倒进小碟子,一次备齐,然后认真洗一次手。之后手不再碰生肉,怎么拿调料都不怕了。\n\n澳大利亚现在是夏天,正是细菌的高发季。希望大家今年夏天少闹肚子。\n\n#调料瓶 #食品安全 #厨房小知识 #做饭 #交叉污染 #葱爆牛肉 #营养智慧 #FriendsIntelligence #不内耗的人生",
    platformTags: [
      "调料瓶",
      "食品安全",
      "厨房小知识",
      "做饭",
      "交叉污染",
      "葱爆牛肉",
    ],
    credits: [
      {
        label: "Music",
        text: "“Meditation Impromptu 01” · Kevin MacLeod (incompetech.com) · CC BY 4.0",
        href: "https://creativecommons.org/licenses/by/4.0/",
      },
      {
        label: "Footage",
        text: "Kitchen footage from Pexels and Mixkit",
      },
    ],
  },
];
