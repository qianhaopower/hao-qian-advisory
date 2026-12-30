import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell, Container } from "@/components/site/Chrome";
import { T } from "@/components/site/Lang";
import { KeyNav } from "@/components/balloons/KeyNav";
import { PieceStage } from "@/components/balloons/PieceStage";
import { Stars } from "@/components/balloons/Stars";
import {
  FORM_ZH,
  TILE_CLASS,
  difficultyName,
  difficultyNameZh,
  findPiece,
  pieceNumber,
  pieces,
  type Piece,
} from "@/content/balloon-pieces";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return pieces.map((piece) => ({ slug: piece.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = findPiece(slug);
  if (!found) return {};
  return {
    title: `${found.piece.name}, No. ${pieceNumber(found.index)} · Balloons`,
    description: found.piece.note,
  };
}

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-t-2 border-line py-3">
      <dt className="meta w-[92px] flex-none">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2 text-[16px] text-ink">{children}</dd>
    </div>
  );
}

function PagerLink({ piece, index, next = false }: { piece: Piece; index: number; next?: boolean }) {
  return (
    <Link
      href={`/balloons/${piece.slug}`}
      className={`tile flex items-center gap-3 rounded-[22px] p-3 text-tile-ink min-[700px]:p-4 ${TILE_CLASS[piece.tile]} ${
        next ? "flex-row-reverse text-right" : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={piece.image.src}
        alt=""
        width={piece.image.width}
        height={piece.image.height}
        loading="lazy"
        decoding="async"
        className="balloon-thumb h-[52px] w-[52px] flex-none object-contain min-[700px]:h-[84px] min-[700px]:w-[84px]"
      />
      <span className="flex min-w-0 flex-col">
        <span className="whitespace-nowrap text-[12px] font-semibold">
          {next ? <T en="Next" zh="下一件" /> : <T en="Previous" zh="上一件" />}
          <span className="hidden min-[700px]:inline"> · No. {pieceNumber(index)}</span>
        </span>
        <span className="display text-[15px] leading-[1.15] min-[700px]:text-[20px]">
          <T en={piece.name} zh={piece.nameZh} />
        </span>
      </span>
    </Link>
  );
}

export default async function PiecePage({ params }: Props) {
  const { slug } = await params;
  const found = findPiece(slug);
  if (!found) notFound();

  const { piece, index, previous, next } = found;
  const hasMaking = Boolean(piece.film || piece.steps?.length);

  return (
    <SiteShell current="/balloons">
      <KeyNav previous={`/balloons/${previous.piece.slug}`} next={`/balloons/${next.piece.slug}`} />
      <Container>
        <div className="flex items-center justify-between gap-4 pt-4 min-[900px]:pt-8">
          <Link
            href="/balloons#collection"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-line px-4 text-[15px] font-semibold transition-colors duration-[250ms] hover:bg-surface"
          >
            <span aria-hidden="true">←</span>
            <T en="The collection" zh="全部作品" />
          </Link>
          <span className="meta">
            {pieceNumber(index)} / {pieceNumber(pieces.length - 1)}
          </span>
        </div>

        <article className="mt-5 grid grid-cols-1 gap-6 min-[900px]:grid-cols-2 min-[900px]:gap-12">
          <PieceStage piece={piece} />

          <div className="min-[900px]:pt-4">
            <div className="meta">No. {pieceNumber(index)}</div>
            <h1 className="display mt-3 text-[38px] leading-[1.02] text-ink min-[900px]:text-[56px]">
              <T en={piece.name} zh={piece.nameZh} />
            </h1>
            <div className="mt-2 text-[18px] text-ink-2">
              <T en={<span lang="zh-Hans">{piece.nameZh}</span>} zh={<span lang="en">{piece.name}</span>} />
            </div>
            <p className="mt-5 max-w-[520px] text-[18px] leading-[1.55] text-ink-2">
              <T en={piece.note} zh={piece.noteZh} />
            </p>

            <dl className="mt-7 max-w-[520px] border-b-2 border-line">
              <Row label={<T en="Form" zh="类型" />}>
                <T en={piece.form} zh={FORM_ZH[piece.form] ?? piece.form} />
              </Row>
              <Row label={<T en="Difficulty" zh="难度" />}>
                <Stars value={piece.difficulty} />
                <T en={difficultyName(piece.difficulty)} zh={difficultyNameZh(piece.difficulty)} />
              </Row>
              <Row label={<T en="Palette" zh="颜色" />}>
                <span className="inline-flex gap-1" aria-hidden="true">
                  {piece.palette.swatches.map((colour) => (
                    <i
                      key={colour}
                      className="block h-5 w-5 rounded-full border-2 border-line"
                      style={{ background: colour }}
                    />
                  ))}
                </span>
                <span data-l="en">{piece.palette.name}</span>
              </Row>
              <Row label={<T en="Medium" zh="材料" />}>
                <T en="Latex and air, twisted by hand" zh="乳胶气球和空气，手工扭成" />
              </Row>
              {piece.balloons && <Row label={<T en="Balloons" zh="气球" />}>{piece.balloons}</Row>}
              {piece.time && <Row label={<T en="Time" zh="用时" />}>{piece.time}</Row>}
              <Row label={<T en="Film" zh="视频" />}>
                {piece.film ? (
                  <a href="#making" className="text-accent underline underline-offset-4">
                    <T en="Watch the making" zh="看制作过程" />
                  </a>
                ) : (
                  <span className="text-faint">
                    <T en="In preparation" zh="还没拍" />
                  </span>
                )}
              </Row>
            </dl>
          </div>
        </article>

        {hasMaking && (
          <section id="making" className="mt-14">
            <h2 className="display text-[28px] leading-[1.1] min-[900px]:text-[40px]">
              <T en="From a straight line" zh="从一根直线开始" />
            </h2>
            {piece.film && (
              <video
                className="mt-6 w-full max-w-[720px] rounded-[22px]"
                src={piece.film.src}
                poster={piece.film.poster}
                controls
                playsInline
                preload="metadata"
              />
            )}
            {piece.steps && piece.steps.length > 0 && (
              <ol className="mt-6 max-w-[640px] list-decimal space-y-2 pl-6 text-[17px] leading-[1.55] text-ink-2">
                {piece.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </section>
        )}

        <nav className="mt-12 grid grid-cols-2 gap-3 min-[1000px]:gap-5" aria-label="More pieces · 其他作品">
          <PagerLink piece={previous.piece} index={previous.index} />
          <PagerLink piece={next.piece} index={next.index} next />
        </nav>
      </Container>
    </SiteShell>
  );
}
