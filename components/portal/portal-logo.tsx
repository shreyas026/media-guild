import Image from "next/image";

/**
 * Brand mark with true circular orbit rings. Unlike `.portal-orb-ring`, this
 * keeps a square frame so the logo's 900×755 aspect ratio never distorts the
 * rotating rings or pushes them into adjacent text.
 */
export function PortalLogoMark({
  size = "sm",
  label = false,
}: {
  size?: "sm" | "lg";
  label?: boolean;
}) {
  const large = size === "lg";

  return (
    <span
      className={
        large
          ? "portal-logo-ring size-20 shrink-0"
          : "portal-logo-ring size-11 shrink-0"
      }
    >
      <Image
        src="/brand/media-guild-mark-bone.png"
        alt={label ? "Media Guild" : ""}
        width={900}
        height={755}
        sizes={large ? "80px" : "44px"}
        className={large ? "h-14 w-auto" : "h-9 w-auto"}
      />
    </span>
  );
}
