import { ChapterHeader } from "@/components/ui/chapter-header";
import { WorkGallery } from "./work-gallery";
import { ArchiveList } from "./archive-list";

export function Work() {
  return (
    <section id="work" className="relative bg-ink-deep pt-[var(--chapter-pad)]">
      <div className="shell-wide">
        <ChapterHeader
          number="03"
          kicker="Seven ways to tell a story"
          title={["Seven ways", "to tell a story."]}
          aside={
            <>
              Film, photography, cinematography,
              <br />
              post, sound, writing, design.
              <br />
              One crew. Seven doors.
            </>
          }
        />
      </div>

      <WorkGallery />

      <div className="shell mt-16 pb-[var(--chapter-pad)] md:mt-24">
        <ArchiveList />
      </div>
    </section>
  );
}
