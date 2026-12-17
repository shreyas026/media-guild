/**
 * Demo seed for the Media Guild OD portal.
 *
 * - Runs against DATABASE_URL (from .env.local when not already in the environment).
 * - Idempotent: domains are upserted, accounts/requests are only created when the
 *   users table is empty (or when run with `--force`, which wipes portal tables).
 * - Every account uses a @mg.test address and every name starts with "Demo" so the
 *   sample data can never be confused with real members.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  if (process.env.DATABASE_URL) return;
  const file = path.join(process.cwd(), ".env.local");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvLocal();

const force = process.argv.includes("--force");

async function main() {
  const password = process.env.SEED_DEMO_PASSWORD;
  if (!password || password.length < 5) {
    throw new Error("Set SEED_DEMO_PASSWORD (min 5 chars) in .env.local before seeding.");
  }

  const { db, sqlClient } = await import("../db/index");
  const { sql } = await import("drizzle-orm");
  const schema = await import("../db/schema");
  const { hashPassword } = await import("../lib/password");
  const { nextRequestCode } = await import("../db/code");
  const { todayIST, addDays, formatDateLong } = await import("../lib/dates");
  const { portalDomains } = await import("../content/od-domains");

  const {
    auditLogs,
    counters,
    domains,
    notifications,
    odApprovals,
    odParticipantDates,
    odParticipants,
    odRequests,
    sessions,
    users,
  } = schema;

  try {
    // 1. Skip if already seeded (unless --force)
    const existingUsers = await db.select({ id: users.id }).from(users).limit(1);
    if (existingUsers.length > 0) {
      if (!force) {
        console.log("Seed skipped: users already exist. Re-run with --force to wipe and reseed.");
        return;
      }
      console.log("--force: wiping portal tables…");
      await db.delete(auditLogs);
      await db.delete(notifications);
      await db.delete(odApprovals);
      await db.delete(odParticipantDates);
      await db.delete(odParticipants);
      await db.delete(odRequests);
      await db.delete(sessions);
      await db.delete(users);
      await db.delete(domains);
      await db.delete(counters);
    }

    // 2. Domains (upsert by slug)
    await db
      .insert(domains)
      .values(portalDomains)
      .onConflictDoUpdate({
        target: domains.slug,
        set: {
          name: sql`excluded.name`,
          description: sql`excluded.description`,
        },
      });
    const domainRows = await db.select().from(domains);
    const domainBySlug = new Map(domainRows.map((d) => [d.slug, d]));

    const passwordHash = hashPassword(password);
    const today = todayIST();

    // 3. Staff accounts
    const [admin] = await db
      .insert(users)
      .values({
        email: "admin@mg.test",
        name: "Demo Admin",
        role: "ADMIN",
        passwordHash,
      })
      .returning();

    await db.insert(users).values({
      email: "test@mg.test",
      name: "Demo Test User",
      role: "ADMIN",
      passwordHash,
    });

    const [faculty] = await db
      .insert(users)
      .values({
        email: "faculty@mg.test",
        name: "Demo Faculty In-charge",
        role: "FACULTY",
        department: "CSE",
        passwordHash,
      })
      .returning();

    // 4. One office bearer per domain
    const bearerSpec: Record<string, { email: string; name: string }> = {
      photography: { email: "bearer.photo@mg.test", name: "Demo Photo Bearer" },
      videography: { email: "bearer.video@mg.test", name: "Demo Video Bearer" },
      "video-editing": { email: "bearer.editing@mg.test", name: "Demo Editing Bearer" },
      hosting: { email: "bearer.hosting@mg.test", name: "Demo Hosting Bearer" },
      direction: { email: "bearer.direction@mg.test", name: "Demo Direction Bearer" },
      "vfx-motion-graphics": { email: "bearer.vfx@mg.test", name: "Demo VFX Bearer" },
      "graphic-design": { email: "bearer.design@mg.test", name: "Demo Design Bearer" },
    };
    const bearerBySlug: Record<string, typeof admin> = {};
    for (const [slug, spec] of Object.entries(bearerSpec)) {
      const domain = domainBySlug.get(slug);
      if (!domain) throw new Error(`Domain ${slug} missing after upsert`);
      const [row] = await db
        .insert(users)
        .values({
          email: spec.email,
          name: spec.name,
          role: "BEARER",
          domainId: domain.id,
          passwordHash,
        })
        .returning();
      bearerBySlug[slug] = row;
    }

    // 5. Two demo student members per domain (clearly fake identities)
    type SeedMember = {
      id: string;
      name: string;
      email: string;
      rollNo: string;
      department: string;
      classSection: string;
      yearOfStudy: string;
      domainId: string;
    };
    const memberSpec: Record<string, { key: string; label: string; dept: string; cls: string; year: string }> = {
      photography: { key: "PHOTO", label: "Photo", dept: "IT", cls: "IT-A", year: "III" },
      videography: { key: "VIDEO", label: "Video", dept: "ECE", cls: "ECE-B", year: "II" },
      "video-editing": { key: "EDITING", label: "Editing", dept: "AIDS", cls: "AIDS-A", year: "II" },
      hosting: { key: "HOSTING", label: "Hosting", dept: "MECH", cls: "MECH-A", year: "IV" },
      direction: { key: "DIRECTION", label: "Direction", dept: "CSE", cls: "CSE-A", year: "III" },
      "vfx-motion-graphics": { key: "VFX", label: "VFX", dept: "EEE", cls: "EEE-A", year: "III" },
      "graphic-design": { key: "DESIGN", label: "Design", dept: "CSE", cls: "CSE-B", year: "II" },
    };
    const membersBySlug: Record<string, SeedMember[]> = {};
    let rollCounter = 1;
    for (const [slug, spec] of Object.entries(memberSpec)) {
      const domain = domainBySlug.get(slug);
      if (!domain) throw new Error(`Domain ${slug} missing after upsert`);
      const list: SeedMember[] = [];
      for (let i = 1; i <= 2; i++) {
        const rollNo = `DEMO${String(rollCounter).padStart(3, "0")}`;
        rollCounter += 1;
        const [row] = await db
          .insert(users)
          .values({
            email: `member.${spec.key.toLowerCase()}${i}@mg.test`,
            name: `Demo ${spec.label} Student ${i}`,
            role: "MEMBER",
            rollNo,
            department: spec.dept,
            classSection: spec.cls,
            yearOfStudy: spec.year,
            domainId: domain.id,
            passwordHash,
          })
          .returning();
        list.push({
          id: row.id,
          name: row.name,
          email: row.email,
          rollNo,
          department: spec.dept,
          classSection: spec.cls,
          yearOfStudy: spec.year,
          domainId: domain.id,
        });
      }
      membersBySlug[slug] = list;
    }

    // Convenience accessors
    const m = (slug: string, index: 0 | 1) => membersBySlug[slug][index];
    const b = (slug: string) => bearerBySlug[slug];
    const d = (slug: string) => {
      const domain = domainBySlug.get(slug);
      if (!domain) throw new Error(`Domain ${slug} missing`);
      return domain;
    };

    const now = Date.now();
    const minsAgo = (minutes: number) => new Date(now - minutes * 60_000);

    async function seedRequest(input: {
      work: string;
      venue: string;
      purpose: string;
      createdBy: string;
      submittedAt: Date;
      status: "PENDING_DOMAIN" | "PENDING_COORDINATOR" | "APPROVED" | "RETURNED";
      signatureState: "NOT_REQUIRED" | "REQUIRED" | "SIGNED";
      flaggedById?: string;
      returnReason?: string;
      approvedById?: string;
      approvedAt?: Date;
      signedById?: string;
      signedAt?: Date;
      dates: string[];
      participants: {
        member: SeedMember;
        slug: string;
        status: "PENDING" | "APPROVED";
        actedById?: string;
        actedAt?: Date;
      }[];
      approvals: {
        actorId: string;
        stage: string;
        action: string;
        comment: string;
        createdAt: Date;
      }[];
      notifications: {
        userId: string;
        type: string;
        title: string;
        body: string;
        readAt?: Date;
      }[];
    }) {
      const code = await nextRequestCode(db);
      const [req] = await db
        .insert(odRequests)
        .values({
          code,
          work: input.work,
          venue: input.venue,
          purpose: input.purpose,
          createdById: input.createdBy,
          status: input.status,
          signatureState: input.signatureState,
          flaggedById: input.flaggedById ?? null,
          returnReason: input.returnReason ?? null,
          submittedAt: input.submittedAt,
          approvedAt: input.approvedAt ?? null,
          approvedById: input.approvedById ?? null,
          signedAt: input.signedAt ?? null,
          signedById: input.signedById ?? null,
          createdAt: input.submittedAt,
          updatedAt: input.approvedAt ?? input.submittedAt,
        })
        .returning();

      for (const p of input.participants) {
        const [row] = await db
          .insert(odParticipants)
          .values({
            requestId: req.id,
            memberId: p.member.id,
            rollNo: p.member.rollNo,
            name: p.member.name,
            department: p.member.department,
            classSection: p.member.classSection,
            yearOfStudy: p.member.yearOfStudy,
            domainId: d(p.slug).id,
            status: p.status,
            actedById: p.actedById ?? null,
            actedAt: p.actedAt ?? null,
            createdAt: input.submittedAt,
          })
          .returning({ id: odParticipants.id });
        await db.insert(odParticipantDates).values(
          input.dates.map((date) => ({ participantId: row.id, date })),
        );
      }

      await db.insert(odApprovals).values(
        input.approvals.map((a) => ({
          requestId: req.id,
          actorId: a.actorId,
          stage: a.stage,
          action: a.action,
          comment: a.comment,
          createdAt: a.createdAt,
        })),
      );

      if (input.notifications.length > 0) {
        await db.insert(notifications).values(
          input.notifications.map((n) => ({
            userId: n.userId,
            type: n.type,
            title: n.title.replace("{code}", code),
            body: n.body.replace("{code}", code),
            link: `/portal/requests/${req.id}`,
            readAt: n.readAt ?? null,
            createdAt: input.submittedAt,
          })),
        );
      }

      await db.insert(auditLogs).values({
        actorId: input.createdBy,
        action: "SEED_OD_REQUEST",
        entity: "od_request",
        entityId: req.id,
        meta: { code, status: input.status },
      });

      console.log(`  ${code} · ${input.status} · ${input.work}`);
      return req;
    }

    // ---- Request 1: PENDING_DOMAIN (bearer needs to act) ----
    {
      const submitter = m("direction", 0);
      const submittedAt = minsAgo(40);
      await seedRequest({
        work: "Demo Campus Tour Shoot",
        venue: "SIET campus, Coimbatore",
        purpose:
          "Demo record — media coverage for the campus tour. Office bearers can approve their domain rows.",
        createdBy: submitter.id,
        submittedAt,
        status: "PENDING_DOMAIN",
        signatureState: "NOT_REQUIRED",
        dates: [addDays(today, 3), addDays(today, 4)],
        participants: [
          { member: submitter, slug: "direction", status: "PENDING" },
          { member: m("direction", 1), slug: "direction", status: "PENDING" },
          { member: m("videography", 0), slug: "videography", status: "PENDING" },
        ],
        approvals: [
          {
            actorId: submitter.id,
            stage: "REQUEST",
            action: "SUBMITTED",
            comment: "3 participant(s), 2 day(s)",
            createdAt: submittedAt,
          },
        ],
        notifications: [
          {
            userId: b("direction").id,
            type: "approval",
            title: "Domain approval needed — {code}",
            body: "Demo Campus Tour Shoot · 2 student(s) from Direction await your approval.",
          },
          {
            userId: b("videography").id,
            type: "approval",
            title: "Domain approval needed — {code}",
            body: "Demo Campus Tour Shoot · 1 student(s) from Videography await your approval.",
          },
          {
            userId: m("direction", 1).id,
            type: "info",
            title: "You were added to OD request {code}",
            body: "Demo Campus Tour Shoot · awaiting domain approval.",
          },
          {
            userId: m("videography", 0).id,
            type: "info",
            title: "You were added to OD request {code}",
            body: "Demo Campus Tour Shoot · awaiting domain approval.",
          },
        ],
      });
    }

    // ---- Request 2: PENDING_COORDINATOR (faculty needs to act; principal signature flagged) ----
    {
      const raiser = b("direction");
      const submittedAt = minsAgo(300);
      const directionApprovedAt = minsAgo(220);
      const photoApprovedAt = minsAgo(200);
      const editApprovedAt = minsAgo(180);
      const flaggedAt = minsAgo(175);
      await seedRequest({
        work: "Demo Annual Day Reel Coverage",
        venue: "Main Auditorium",
        purpose:
          "Demo record — photo, editing and direction students covering the annual day programme for the Guild reel.",
        createdBy: raiser.id,
        submittedAt,
        status: "PENDING_COORDINATOR",
        signatureState: "REQUIRED",
        flaggedById: b("photography").id,
        dates: [addDays(today, 5), addDays(today, 6)],
        participants: [
          {
            member: m("photography", 0),
            slug: "photography",
            status: "APPROVED",
            actedById: b("photography").id,
            actedAt: photoApprovedAt,
          },
          {
            member: m("video-editing", 0),
            slug: "video-editing",
            status: "APPROVED",
            actedById: b("video-editing").id,
            actedAt: editApprovedAt,
          },
          {
            member: m("direction", 1),
            slug: "direction",
            status: "APPROVED",
            actedById: b("direction").id,
            actedAt: directionApprovedAt,
          },
        ],
        approvals: [
          {
            actorId: raiser.id,
            stage: "REQUEST",
            action: "SUBMITTED",
            comment: "3 participant(s), 2 day(s)",
            createdAt: submittedAt,
          },
          {
            actorId: b("photography").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("photography", 0).name} (${m("photography", 0).rollNo})`,
            createdAt: photoApprovedAt,
          },
          {
            actorId: b("photography").id,
            stage: "DOMAIN",
            action: "FLAGGED",
            comment: "Principal signature marked as required",
            createdAt: flaggedAt,
          },
          {
            actorId: b("video-editing").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("video-editing", 0).name} (${m("video-editing", 0).rollNo})`,
            createdAt: editApprovedAt,
          },
          {
            actorId: b("direction").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("direction", 1).name} (${m("direction", 1).rollNo})`,
            createdAt: directionApprovedAt,
          },
          {
            actorId: b("direction").id,
            stage: "SYSTEM",
            action: "ALL_DOMAIN_APPROVED",
            comment: "Every participant row has domain approval",
            createdAt: directionApprovedAt,
          },
        ],
        notifications: [
          {
            userId: faculty.id,
            type: "approval",
            title: "Final approval needed — {code}",
            body: "Demo Annual Day Reel Coverage has all domain approvals and awaits the Faculty In-charge.",
          },
          {
            userId: admin.id,
            type: "approval",
            title: "Final approval needed — {code}",
            body: "Demo Annual Day Reel Coverage has all domain approvals and awaits the Faculty In-charge.",
          },
          {
            userId: raiser.id,
            type: "info",
            title: "Domain approvals complete — {code}",
            body: "Demo Annual Day Reel Coverage is now with the Faculty In-charge for final approval.",
            readAt: minsAgo(160),
          },
        ],
      });
    }

    // ---- Request 3: APPROVED (no Principal signature needed) ----
    {
      const raiser = b("hosting");
      const submittedAt = minsAgo(1440);
      const hostingAt = minsAgo(1380);
      const vfxAt = minsAgo(1360);
      const allAt = minsAgo(1360);
      const approvedAt = minsAgo(1200);
      await seedRequest({
        work: "Demo Podcast Set Recording",
        venue: "Media Studio, Block C",
        purpose:
          "Demo record — hosting and VFX students recording the pilot episode of the Guild podcast.",
        createdBy: raiser.id,
        submittedAt,
        status: "APPROVED",
        signatureState: "NOT_REQUIRED",
        approvedById: faculty.id,
        approvedAt,
        dates: [addDays(today, 8)],
        participants: [
          {
            member: m("hosting", 0),
            slug: "hosting",
            status: "APPROVED",
            actedById: b("hosting").id,
            actedAt: hostingAt,
          },
          {
            member: m("hosting", 1),
            slug: "hosting",
            status: "APPROVED",
            actedById: b("hosting").id,
            actedAt: hostingAt,
          },
          {
            member: m("vfx-motion-graphics", 0),
            slug: "vfx-motion-graphics",
            status: "APPROVED",
            actedById: b("vfx-motion-graphics").id,
            actedAt: vfxAt,
          },
        ],
        approvals: [
          {
            actorId: raiser.id,
            stage: "REQUEST",
            action: "SUBMITTED",
            comment: "3 participant(s), 1 day(s)",
            createdAt: submittedAt,
          },
          {
            actorId: b("hosting").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("hosting", 0).name} (${m("hosting", 0).rollNo})`,
            createdAt: hostingAt,
          },
          {
            actorId: b("hosting").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("hosting", 1).name} (${m("hosting", 1).rollNo})`,
            createdAt: hostingAt,
          },
          {
            actorId: b("vfx-motion-graphics").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("vfx-motion-graphics", 0).name} (${m("vfx-motion-graphics", 0).rollNo})`,
            createdAt: vfxAt,
          },
          {
            actorId: b("vfx-motion-graphics").id,
            stage: "SYSTEM",
            action: "ALL_DOMAIN_APPROVED",
            comment: "Every participant row has domain approval",
            createdAt: allAt,
          },
          {
            actorId: faculty.id,
            stage: "FACULTY",
            action: "FACULTY_APPROVED",
            comment: "Final OD approval granted · Principal signature not required",
            createdAt: approvedAt,
          },
        ],
        notifications: [
          {
            userId: m("hosting", 0).id,
            type: "success",
            title: "OD approved — {code}",
            body: "Demo Podcast Set Recording: OD granted by the Faculty In-charge.",
            readAt: minsAgo(1100),
          },
          {
            userId: m("hosting", 1).id,
            type: "success",
            title: "OD approved — {code}",
            body: "Demo Podcast Set Recording: OD granted by the Faculty In-charge.",
          },
          {
            userId: m("vfx-motion-graphics", 0).id,
            type: "success",
            title: "OD approved — {code}",
            body: "Demo Podcast Set Recording: OD granted by the Faculty In-charge.",
          },
        ],
      });
    }

    // ---- Request 4: APPROVED + Principal signed ----
    {
      const raiser = faculty;
      const submittedAt = minsAgo(2880);
      const pAt = minsAgo(2800);
      const dAt = minsAgo(2780);
      const eAt = minsAgo(2760);
      const allAt = minsAgo(2760);
      const flagAt = minsAgo(2790);
      const approvedAt = minsAgo(2600);
      const signedAt = minsAgo(2000);
      await seedRequest({
        work: "Demo Convocation Photo Archive",
        venue: "College Grounds",
        purpose:
          "Demo record — photo, VFX and editing students documenting the convocation for the institutional archive.",
        createdBy: raiser.id,
        submittedAt,
        status: "APPROVED",
        signatureState: "SIGNED",
        flaggedById: b("photography").id,
        approvedById: faculty.id,
        approvedAt,
        signedById: faculty.id,
        signedAt,
        dates: [addDays(today, 1), addDays(today, 2)],
        participants: [
          {
            member: m("photography", 1),
            slug: "photography",
            status: "APPROVED",
            actedById: b("photography").id,
            actedAt: pAt,
          },
          {
            member: m("vfx-motion-graphics", 1),
            slug: "vfx-motion-graphics",
            status: "APPROVED",
            actedById: b("vfx-motion-graphics").id,
            actedAt: dAt,
          },
          {
            member: m("video-editing", 1),
            slug: "video-editing",
            status: "APPROVED",
            actedById: b("video-editing").id,
            actedAt: eAt,
          },
        ],
        approvals: [
          {
            actorId: raiser.id,
            stage: "REQUEST",
            action: "SUBMITTED",
            comment: "3 participant(s), 2 day(s)",
            createdAt: submittedAt,
          },
          {
            actorId: b("photography").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("photography", 1).name} (${m("photography", 1).rollNo})`,
            createdAt: pAt,
          },
          {
            actorId: b("photography").id,
            stage: "DOMAIN",
            action: "FLAGGED",
            comment: "Principal signature marked as required",
            createdAt: flagAt,
          },
          {
            actorId: b("vfx-motion-graphics").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("vfx-motion-graphics", 1).name} (${m("vfx-motion-graphics", 1).rollNo})`,
            createdAt: dAt,
          },
          {
            actorId: b("video-editing").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("video-editing", 1).name} (${m("video-editing", 1).rollNo})`,
            createdAt: eAt,
          },
          {
            actorId: b("video-editing").id,
            stage: "SYSTEM",
            action: "ALL_DOMAIN_APPROVED",
            comment: "Every participant row has domain approval",
            createdAt: allAt,
          },
          {
            actorId: faculty.id,
            stage: "FACULTY",
            action: "FACULTY_APPROVED",
            comment: "Final OD approval granted · Principal signature required",
            createdAt: approvedAt,
          },
          {
            actorId: faculty.id,
            stage: "PRINCIPAL",
            action: "SIGNED",
            comment: "Printed sheet signed by the Principal and recorded by the Faculty In-charge",
            createdAt: signedAt,
          },
        ],
        notifications: [
          {
            userId: m("photography", 1).id,
            type: "success",
            title: "OD sheet signed — {code}",
            body: "Demo Convocation Photo Archive: the signed OD sheet has been recorded and archived.",
          },
          {
            userId: m("vfx-motion-graphics", 1).id,
            type: "success",
            title: "OD sheet signed — {code}",
            body: "Demo Convocation Photo Archive: the signed OD sheet has been recorded and archived.",
          },
          {
            userId: m("video-editing", 1).id,
            type: "success",
            title: "OD sheet signed — {code}",
            body: "Demo Convocation Photo Archive: the signed OD sheet has been recorded and archived.",
          },
        ],
      });
    }

    // ---- Request 5: Archived past OD ----
    {
      const raiser = b("photography");
      const submittedAt = minsAgo(20000);
      const pAt = minsAgo(19900);
      const vfxAt = minsAgo(19880);
      const hostingAt = minsAgo(19860);
      const allAt = minsAgo(19860);
      const approvedAt = minsAgo(19700);
      await seedRequest({
        work: "Demo Alumni Meet Documentation",
        venue: "SIET campus, Coimbatore",
        purpose: "Demo archive record — stills and social coverage of the alumni meet.",
        createdBy: raiser.id,
        submittedAt,
        status: "APPROVED",
        signatureState: "NOT_REQUIRED",
        approvedById: faculty.id,
        approvedAt,
        dates: [addDays(today, -6), addDays(today, -5)],
        participants: [
          {
            member: m("photography", 0),
            slug: "photography",
            status: "APPROVED",
            actedById: b("photography").id,
            actedAt: pAt,
          },
          {
            member: m("vfx-motion-graphics", 0),
            slug: "vfx-motion-graphics",
            status: "APPROVED",
            actedById: b("vfx-motion-graphics").id,
            actedAt: vfxAt,
          },
          {
            member: m("hosting", 0),
            slug: "hosting",
            status: "APPROVED",
            actedById: b("hosting").id,
            actedAt: hostingAt,
          },
        ],
        approvals: [
          {
            actorId: raiser.id,
            stage: "REQUEST",
            action: "SUBMITTED",
            comment: "3 participant(s), 2 day(s)",
            createdAt: submittedAt,
          },
          {
            actorId: b("photography").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("photography", 0).name} (${m("photography", 0).rollNo})`,
            createdAt: pAt,
          },
          {
            actorId: b("vfx-motion-graphics").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("vfx-motion-graphics", 0).name} (${m("vfx-motion-graphics", 0).rollNo})`,
            createdAt: vfxAt,
          },
          {
            actorId: b("hosting").id,
            stage: "DOMAIN",
            action: "APPROVED",
            comment: `Approved ${m("hosting", 0).name} (${m("hosting", 0).rollNo})`,
            createdAt: hostingAt,
          },
          {
            actorId: b("hosting").id,
            stage: "SYSTEM",
            action: "ALL_DOMAIN_APPROVED",
            comment: "Every participant row has domain approval",
            createdAt: allAt,
          },
          {
            actorId: faculty.id,
            stage: "FACULTY",
            action: "FACULTY_APPROVED",
            comment: "Final OD approval granted · Principal signature not required",
            createdAt: approvedAt,
          },
        ],
        notifications: [],
      });
    }

    // ---- Request 6: RETURNED (member can edit and resubmit) ----
    {
      const raiser = m("direction", 0);
      const submittedAt = minsAgo(90);
      const returnedAt = minsAgo(45);
      const reason = "Add the shoot location and move the date to match the revised schedule.";
      await seedRequest({
        work: "Demo Short Film Location Recce",
        venue: "",
        purpose: "Demo record — location scouting for the Guild short film. Returned for more detail.",
        createdBy: raiser.id,
        submittedAt,
        status: "RETURNED",
        signatureState: "NOT_REQUIRED",
        returnReason: reason,
        dates: [addDays(today, 7)],
        participants: [{ member: raiser, slug: "direction", status: "PENDING" }],
        approvals: [
          {
            actorId: raiser.id,
            stage: "REQUEST",
            action: "SUBMITTED",
            comment: "1 participant(s), 1 day(s)",
            createdAt: submittedAt,
          },
          {
            actorId: b("direction").id,
            stage: "DOMAIN",
            action: "RETURNED",
            comment: reason,
            createdAt: returnedAt,
          },
        ],
        notifications: [
          {
            userId: raiser.id,
            type: "warning",
            title: "OD request {code} was returned",
            body: reason,
          },
        ],
      });
    }

    console.log("\nSeed complete.");
    console.log(`Dates are relative to today (${formatDateLong(today)}, IST).`);
    console.log("\nDemo accounts (all share the SEED_DEMO_PASSWORD from .env.local):");
    const accountLines = [
      ["Admin", "admin@mg.test"],
      ["Test admin", "test@mg.test"],
      ["Faculty In-charge", "faculty@mg.test"],
      ["Photography bearer", "bearer.photo@mg.test"],
      ["Videography bearer", "bearer.video@mg.test"],
      ["Video Editing bearer", "bearer.editing@mg.test"],
      ["Hosting bearer", "bearer.hosting@mg.test"],
      ["Direction bearer", "bearer.direction@mg.test"],
      ["VFX & Motion Graphics bearer", "bearer.vfx@mg.test"],
      ["Graphic Design bearer", "bearer.design@mg.test"],
      ["Member (Direction) — has own requests", "member.direction1@mg.test"],
      ["Member (Photo)", "member.photo1@mg.test"],
    ];
    for (const [label, email] of accountLines) {
      console.log(`  ${email.padEnd(28)} ${label}`);
    }
  } finally {
    await sqlClient.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
