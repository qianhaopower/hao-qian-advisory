import Link from "next/link";
import { DOORS, SITE, type Door } from "@/content/site";
import { Wordmark } from "@/components/site/Wordmark";
import { LangToggle, T } from "@/components/site/Lang";

/* 1140px container, 48px margins (20px under 900px) */
export function Container({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[1236px] px-5 min-[900px]:px-12 ${className}`}>
      {children}
    </div>
  );
}

function isOpen(door: Door, current?: string) {
  if (!current) return false;
  return door.under.some((p) => current === p || current.startsWith(`${p}/`));
}

/* A door goes to one address, except Today, whose deck has an edition per
 * language: there the link itself is written twice, like the words. */
function DoorLink({
  door,
  className,
  children,
}: {
  door: Door;
  className: string;
  children: React.ReactNode;
}) {
  /* The game needs a page of its own (see CLAUDE.md): /fish-run is a normal
     room, so a Link is right here; only /fish-run/play must be a plain <a>. */
  if (!door.hrefEn) {
    return (
      <Link href={door.href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <>
      <Link href={door.hrefEn} data-l="en" className={className}>
        {children}
      </Link>
      <Link href={door.href} data-l="zh" className={className}>
        {children}
      </Link>
    </>
  );
}

function SearchLink() {
  return (
    <Link
      href="/search"
      aria-label="Search · 搜索"
      className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-line text-ink transition-colors duration-[250ms] hover:bg-surface"
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
    </Link>
  );
}

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header>
      <Container className="flex h-[64px] items-center justify-between gap-3 min-[900px]:h-[84px]">
        <Wordmark />
        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="mr-1 hidden items-center gap-1 min-[900px]:flex">
            {DOORS.map((door) => (
              <DoorLink
                key={door.id}
                door={door}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[16px] font-semibold transition-colors duration-[250ms] hover:bg-surface ${
                  isOpen(door, current) ? "bg-surface text-ink" : "text-ink"
                }`}
              >
                <span lang="zh-Hans" className="display text-[18px]">
                  {door.glyph}
                </span>
                <T en={door.en} zh={door.zh} />
              </DoorLink>
            ))}
          </nav>
          <LangToggle />
          <SearchLink />
        </div>
      </Container>
    </header>
  );
}

/* Phones: the five doors sit under the thumb (the eight-word nav used to wrap
 * to three lines at the top of every page). */
export function TabBar({ current }: { current?: string }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-paper px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] min-[900px]:hidden"
    >
      <div className="mx-auto flex max-w-[520px] gap-1">
        {DOORS.map((door) => (
          <DoorLink
            key={door.id}
            door={door}
            className={`flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[16px] transition-colors duration-[250ms] ${
              isOpen(door, current) ? "bg-sun text-tile-ink" : "text-ink"
            }`}
          >
            <span lang="zh-Hans" className="display text-[20px] leading-none">
              {door.glyph}
            </span>
            <span className="text-[11px] font-semibold leading-none">
              <T en={door.en} zh={door.zh} />
            </span>
          </DoorLink>
        ))}
      </div>
    </nav>
  );
}

export function SiteFooter() {
  const link =
    "inline-flex min-h-[44px] items-center text-ink-2 underline decoration-line underline-offset-4 transition-colors duration-[250ms] hover:text-ink";
  return (
    <footer className="mt-20 pb-[84px] min-[900px]:mt-28 min-[900px]:pb-0">
      <Container className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t-2 border-line py-6 text-[14px] font-medium">
        <a href={SITE.linkedin} className={link}>
          LinkedIn
        </a>
        {SITE.xiaohongshu && (
          <a href={SITE.xiaohongshu} lang="zh-Hans" className={link}>
            小红书
          </a>
        )}
        <a href={SITE.github} className={link}>
          GitHub
        </a>
        <a href="/feed.xml" className={link}>
          RSS
        </a>
        <Link href="/archive" className={link}>
          <T en="Archive" zh="存档" />
        </Link>
        {SITE.gaId && (
          <p className="basis-full text-[12px] font-normal text-faint">
            <T
              en="Visits are counted with Google Analytics"
              zh="本站用 Google Analytics 统计访问量"
            />
          </p>
        )}
      </Container>
    </footer>
  );
}

export function SiteShell({
  current,
  children,
}: {
  current?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="library flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader current={current} />
      <main className="fade-up flex-1">{children}</main>
      <SiteFooter />
      <TabBar current={current} />
    </div>
  );
}

/* Section kicker — a small label above a title */
export function Kicker({ children }: { children: React.ReactNode }) {
  return <div className="meta">{children}</div>;
}

/* Page title — the display voice */
export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="display mt-4 text-[38px] leading-[1.02] text-ink min-[900px]:text-[64px]">
      {children}
    </h1>
  );
}

/* One line under a page title */
export function Lede({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 max-w-[640px] text-[18px] leading-[1.5] text-ink-2 min-[900px]:text-[21px]">
      {children}
    </p>
  );
}

/* A coloured chip: the door's character and its name */
export function Chip({
  glyph,
  children,
  className = "bg-tile-ink text-white",
}: {
  glyph?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 self-start whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] ${className}`}
    >
      {glyph && (
        <span lang="zh-Hans" className="display text-[16px] leading-none tracking-normal">
          {glyph}
        </span>
      )}
      {children}
    </span>
  );
}

/* Quiet callout — warm surface, small label, no icons */
export function Note({
  label = "Note",
  children,
}: {
  label?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-4 rounded-[14px] bg-surface px-6 py-5">
      <span className="meta flex-none !text-[11px] text-accent">{label}</span>
      <span className="text-[14.5px] leading-[1.65] text-ink-2">{children}</span>
    </div>
  );
}
