import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { MaskLines } from "./mask-lines";

type ChapterHeaderProps = {
  number: string;
  kicker: string;
  title: ReactNode[];
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
};

export function ChapterHeader({
  number,
  kicker,
  title,
  aside,
  className,
  titleClassName,
}: ChapterHeaderProps) {
  return (
    <header className={cn("relative", className)}>
      <div className="hairline" />
      <div className="flex flex-wrap items-start justify-between gap-6 pt-5">
        <p className="label flex items-center gap-5">
          <span className="text-crimson">{number}</span>
          <span>{kicker}</span>
        </p>
        {aside ? (
          <div className="label max-w-[24rem] text-left leading-relaxed text-smoke-dim md:text-right">
            {aside}
          </div>
        ) : null}
      </div>

      <MaskLines
        lines={title}
        className={cn(
          "display mt-10 text-[clamp(3.2rem,9vw,9.5rem)] text-bone",
          titleClassName,
        )}
      />
    </header>
  );
}
