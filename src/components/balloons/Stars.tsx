const STAR = "M12 2.8l2.84 5.76 6.36.92-4.6 4.49 1.09 6.33L12 17.31 6.31 20.3l1.09-6.33-4.6-4.49 6.36-.92z";
const LEFT_HALF = "M12 2.8v14.51L6.31 20.3l1.09-6.33-4.6-4.49 6.36-.92z";

export function Star({ fill, className = "h-[15px] w-[15px]" }: { fill: 0 | 0.5 | 1; className?: string }) {
  return (
    <svg className={`inline-block flex-none ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={STAR}
        fill={fill === 1 ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        opacity={fill === 1 ? 1 : 0.45}
      />
      {fill === 0.5 && <path d={LEFT_HALF} fill="currentColor" />}
    </svg>
  );
}

/*
 * Difficulty in stars. Up to five it is a row of five with the earned ones
 * filled; above five it is off the scale and reads "★ × 100".
 */
export function Stars({ value }: { value: number }) {
  if (value > 5) {
    return (
      <span
        className="inline-flex items-center gap-1 whitespace-nowrap font-semibold"
        role="img"
        aria-label={`Difficulty: ${value} stars, off the scale`}
      >
        <Star fill={1} />
        <span className="text-[13px]">× {value}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-[1px]" role="img" aria-label={`Difficulty: ${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} fill={value >= n ? 1 : value >= n - 0.5 ? 0.5 : 0} />
      ))}
    </span>
  );
}
