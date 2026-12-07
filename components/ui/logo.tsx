import Image from "next/image";
import { cn } from "@/lib/cn";

type LogoProps = {
  variant?: "mark" | "lockup";
  className?: string;
  priority?: boolean;
};

export function Logo({ variant = "mark", className, priority }: LogoProps) {
  const isMark = variant === "mark";

  return (
    <Image
      src={
        isMark
          ? "/brand/media-guild-mark-bone.png"
          : "/brand/media-guild-lockup-bone.png"
      }
      alt="Media Guild"
      width={isMark ? 1200 : 1800}
      height={isMark ? 470 : 916}
      sizes={isMark ? "(min-width: 768px) 96px, 80px" : "(min-width: 768px) 300px, 240px"}
      loading={priority ? "eager" : "lazy"}
      className={cn("h-auto w-auto select-none", className)}
    />
  );
}
