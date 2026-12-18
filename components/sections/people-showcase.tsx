import Image from "next/image";
import { bearers, leadership, type Person } from "@/content/people";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

function PortraitCard({
  person,
  index,
  featured = false,
}: {
  person: Person;
  index: number;
  featured?: boolean;
}) {
  return (
    <figure className={cn("people-card", featured && "people-card-lead")}>
      <Image
        src={person.image}
        alt={`Portrait of ${person.name}, ${person.role}${person.domain ? `, ${person.domain}` : ""}`}
        width={800}
        height={1000}
        sizes={
          featured
            ? "(min-width: 1024px) 24vw, 50vw"
            : "(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 50vw"
        }
        className="people-portrait"
      />
      <span aria-hidden="true" className="people-shade" />
      <span aria-hidden="true" className="people-index">
        <span className="people-index-rule" />
        {String(index + 1).padStart(2, "0")}
      </span>
      <figcaption className="people-caption">
        <span className="people-role">
          <span className="block text-crimson">{person.role}</span>
          {person.domain ? (
            <span className="mt-0.5 block text-bone/65">{person.domain}</span>
          ) : null}
        </span>
        <span className={cn("people-name", featured && "people-name-lead")}>
          {person.name}
        </span>
      </figcaption>
    </figure>
  );
}

export function PeopleShowcase() {
  return (
    <div className="mt-16 md:mt-24">
      <div className="hairline" />

      <div className="grid gap-8 pt-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <p className="label flex items-center gap-3 text-crimson">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-crimson" />
            Faces of the Guild · 2026
          </p>
          <h3 className="editorial mt-4 text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.95] text-bone">
            The faces of 2026<span className="text-crimson">.</span>
          </h3>
        </Reveal>

        <Reveal className="lg:col-span-5 lg:col-start-8 lg:pt-9" delay={0.08}>
          <p className="max-w-[42ch] text-sm leading-relaxed text-smoke md:text-base">
            The Guild office, faculty coordinators and domain bearers who keep
            the room running this year — from the first brief to the final
            signature.
          </p>
          <p className="label mt-5 text-smoke-dim">
            26 portraits · seven domains
          </p>
        </Reveal>
      </div>

      <div className="mt-10 md:mt-14">
        <div className="flex flex-col gap-1.5 border-b border-bone/10 pb-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <p className="label text-bone">Guild office &amp; faculty coordinators</p>
          <p className="label text-smoke-dim">04 portraits</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {leadership.map((person, index) => (
            <Reveal
              key={person.slug}
              delay={Math.min(index * 0.06, 0.24)}
              y={28}
              duration={0.95}
            >
              <PortraitCard person={person} index={index} featured />
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-12 md:mt-16">
        <div className="flex flex-col gap-1.5 border-b border-bone/10 pb-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <p className="label text-bone">Office &amp; co-office bearers</p>
          <p className="label text-smoke-dim">22 bearers · seven domains</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
          {bearers.map((person, index) => (
            <Reveal
              key={person.slug}
              delay={Math.min((index % 4) * 0.05, 0.15)}
              y={24}
              duration={0.9}
            >
              <PortraitCard person={person} index={index} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
