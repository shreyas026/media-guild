"use server";

import { redirect } from "next/navigation";
import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  auditLogs,
  domains,
  odApprovals,
  odParticipantDates,
  odParticipants,
  odRequests,
  users,
} from "@/db/schema";
import { nextRequestCode } from "@/db/code";
import { requireUser } from "@/lib/auth";
import {
  MAX_OD_DAYS,
  enumerateDates,
  formatDateList,
  isValidDateStr,
  todayIST,
} from "@/lib/dates";
import { notifyUsers, userIdsByRole, userIdsByRoles } from "@/lib/notify";
import { errorMessage, isStaffRole } from "@/lib/od";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(path: string, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}error=${encodeURIComponent(message)}`);
}

function ok(path: string, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}ok=${encodeURIComponent(message)}`);
}

type ParsedRequestFields = {
  work: string;
  venue: string;
  purpose: string;
  startDate: string;
  endDate: string;
  dates: string[];
};

function parseRequestFields(
  formData: FormData,
  back: string,
): ParsedRequestFields {
  const work = String(formData.get("work") ?? "").trim();
  const venue = String(formData.get("venue") ?? "").trim();
  const purpose = String(formData.get("purpose") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");

  if (work.length < 3 || work.length > 160) {
    fail(back, "Work engaged must be between 3 and 160 characters.");
  }
  if (venue.length > 160) fail(back, "Venue must be 160 characters or fewer.");
  if (purpose.length > 600) fail(back, "Purpose must be 600 characters or fewer.");
  if (!isValidDateStr(startDate) || !isValidDateStr(endDate)) {
    fail(back, "Choose a valid start date and end date.");
  }
  if (startDate < todayIST()) {
    fail(back, "OD can only be requested for today or future dates.");
  }
  const dates = enumerateDates(startDate, endDate, MAX_OD_DAYS);
  if (!dates) {
    fail(back, `Choose a valid date range of at most ${MAX_OD_DAYS} days.`);
  }
  return { work, venue, purpose, startDate, endDate, dates };
}

async function loadMemberRows(ids: string[], back: string) {
  if (ids.length === 0) fail(back, "Select at least one student.");
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      rollNo: users.rollNo,
      department: users.department,
      classSection: users.classSection,
      yearOfStudy: users.yearOfStudy,
      domainId: users.domainId,
    })
    .from(users)
    .where(and(inArray(users.id, ids), eq(users.role, "MEMBER"), eq(users.isActive, true)));

  if (rows.length !== ids.length) {
    fail(back, "One or more selected students are invalid or inactive.");
  }
  for (const row of rows) {
    if (!row.domainId || !row.rollNo) {
      fail(
        back,
        `${row.name} needs a roll number and a domain assigned before an OD request can be raised.`,
      );
    }
  }
  return rows as (typeof rows[number] & { domainId: string; rollNo: string })[];
}

async function notifyDomainBearers(
  requestId: string,
  code: string,
  work: string,
  memberRows: { domainId: string }[],
  actorId: string,
) {
  const domainIds = [...new Set(memberRows.map((m) => m.domainId))];
  const adminIds = await userIdsByRole("ADMIN");
  const link = `/portal/requests/${requestId}`;
  for (const domainId of domainIds) {
    const bearerIds = (await userIdsByRole("BEARER", { domainId })).filter((id) => id !== actorId);
    const [domain] = await db
      .select({ name: domains.name })
      .from(domains)
      .where(eq(domains.id, domainId))
      .limit(1);
    const count = memberRows.filter((m) => m.domainId === domainId).length;
    if (bearerIds.length > 0) {
      await notifyUsers(bearerIds, {
        type: "approval",
        title: `Domain approval needed — ${code}`,
        body: `${work} · ${count} student(s) from ${domain?.name ?? "your domain"} await your approval.`,
        link,
      });
    } else {
      await notifyUsers(
        adminIds.filter((id) => id !== actorId),
        {
          type: "warning",
          title: `No domain bearer for ${domain?.name ?? "a domain"} — ${code}`,
          body: `${work} has pending rows with no active office bearer. Assign one or approve as admin.`,
          link: `/portal/requests/${requestId}`,
        },
      );
    }
  }
}

export async function createRequestAction(formData: FormData) {
  const user = await requireUser();
  const back = "/portal/requests/new";
  const fields = parseRequestFields(formData, back);

  let participantIds: string[];
  if (user.role === "MEMBER") {
    participantIds = [user.id];
  } else {
    participantIds = [
      ...new Set(
        formData
          .getAll("participantIds")
          .map((v) => String(v))
          .filter((v) => UUID_RE.test(v)),
      ),
    ];
    if (participantIds.length === 0) fail(back, "Select at least one student.");
  }

  const memberRows = await loadMemberRows(participantIds, back);

  let requestId = "";
  let code = "";
  try {
    const created = await db.transaction(async (tx) => {
      const requestCode = await nextRequestCode(tx);
      const [req] = await tx
        .insert(odRequests)
        .values({
          code: requestCode,
          work: fields.work,
          venue: fields.venue,
          purpose: fields.purpose,
          createdById: user.id,
        })
        .returning();
      for (const member of memberRows) {
        const [participant] = await tx
          .insert(odParticipants)
          .values({
            requestId: req.id,
            memberId: member.id,
            rollNo: member.rollNo,
            name: member.name,
            department: member.department,
            classSection: member.classSection,
            yearOfStudy: member.yearOfStudy,
            domainId: member.domainId,
          })
          .returning({ id: odParticipants.id });
        await tx.insert(odParticipantDates).values(
          fields.dates.map((date) => ({ participantId: participant.id, date })),
        );
      }
      await tx.insert(odApprovals).values({
        requestId: req.id,
        actorId: user.id,
        stage: "REQUEST",
        action: "SUBMITTED",
        comment: `${memberRows.length} participant(s), ${fields.dates.length} day(s)`,
      });
      await tx.insert(auditLogs).values({
        actorId: user.id,
        action: "OD_SUBMITTED",
        entity: "od_request",
        entityId: req.id,
        meta: { code: requestCode, participants: memberRows.length, dates: fields.dates },
      });
      return req;
    });
    requestId = created.id;
    code = created.code;
  } catch (error) {
    fail(back, errorMessage(error));
  }

  const link = `/portal/requests/${requestId}`;
  const otherParticipants = memberRows.filter((m) => m.id !== user.id).map((m) => m.id);
  await notifyUsers(otherParticipants, {
    type: "info",
    title: `You were added to OD request ${code}`,
    body: `${fields.work} · ${formatDateList(fields.dates)}. Awaiting domain approval.`,
    link,
  });
  await notifyDomainBearers(requestId, code, fields.work, memberRows, user.id);

  ok(link, `OD request ${code} submitted for approval.`);
}

export async function updateRequestAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const detailPath = `/portal/requests/${id}`;
  const editPath = `/portal/requests/${id}/edit`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");

  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");
  const canEdit = request.createdById === user.id || user.role === "ADMIN";
  if (!canEdit) fail(detailPath, "You cannot edit this request.");
  if (request.status !== "RETURNED") {
    fail(detailPath, "Only returned requests can be edited.");
  }

  const fields = parseRequestFields(formData, editPath);

  let participantIds: string[];
  if (user.role === "MEMBER") {
    participantIds = [user.id];
  } else {
    participantIds = [
      ...new Set(
        formData
          .getAll("participantIds")
          .map((v) => String(v))
          .filter((v) => UUID_RE.test(v)),
      ),
    ];
  }
  const memberRows = await loadMemberRows(participantIds, editPath);

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(odRequests)
        .set({
          work: fields.work,
          venue: fields.venue,
          purpose: fields.purpose,
          status: "PENDING_DOMAIN",
          returnReason: null,
          updatedAt: new Date(),
        })
        .where(eq(odRequests.id, id));
      await tx.delete(odParticipants).where(eq(odParticipants.requestId, id));
      for (const member of memberRows) {
        const [participant] = await tx
          .insert(odParticipants)
          .values({
            requestId: id,
            memberId: member.id,
            rollNo: member.rollNo,
            name: member.name,
            department: member.department,
            classSection: member.classSection,
            yearOfStudy: member.yearOfStudy,
            domainId: member.domainId,
          })
          .returning({ id: odParticipants.id });
        await tx.insert(odParticipantDates).values(
          fields.dates.map((date) => ({ participantId: participant.id, date })),
        );
      }
      await tx.insert(odApprovals).values({
        requestId: id,
        actorId: user.id,
        stage: "REQUEST",
        action: "RESUBMITTED",
        comment: `${memberRows.length} participant(s), ${fields.dates.length} day(s)`,
      });
      await tx.insert(auditLogs).values({
        actorId: user.id,
        action: "OD_RESUBMITTED",
        entity: "od_request",
        entityId: id,
        meta: { code: request.code },
      });
    });
  } catch (error) {
    fail(editPath, errorMessage(error));
  }

  const otherParticipants = memberRows.filter((m) => m.id !== user.id).map((m) => m.id);
  await notifyUsers(otherParticipants, {
    type: "info",
    title: `OD request ${request.code} was updated`,
    body: `${fields.work} · ${formatDateList(fields.dates)}. Awaiting fresh domain approvals.`,
    link: detailPath,
  });
  await notifyDomainBearers(id, request.code, fields.work, memberRows, user.id);

  ok(detailPath, "Request resubmitted for domain approval.");
}

export async function cancelRequestAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const detailPath = `/portal/requests/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");
  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");
  if (request.createdById !== user.id && user.role !== "ADMIN") {
    fail(detailPath, "Only the person who raised this request can cancel it.");
  }
  if (!["PENDING_DOMAIN", "PENDING_COORDINATOR", "RETURNED"].includes(request.status)) {
    fail(detailPath, "This request can no longer be cancelled.");
  }

  await db
    .update(odRequests)
    .set({ status: "CANCELLED", updatedAt: new Date() })
    .where(eq(odRequests.id, id));
  await db.insert(odApprovals).values({
    requestId: id,
    actorId: user.id,
    stage: "REQUEST",
    action: "CANCELLED",
    comment: "Cancelled by requester",
  });
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "OD_CANCELLED",
    entity: "od_request",
    entityId: id,
    meta: { code: request.code },
  });

  const participantRows = await db
    .select({ memberId: odParticipants.memberId })
    .from(odParticipants)
    .where(eq(odParticipants.requestId, id));
  await notifyUsers(
    participantRows.map((p) => p.memberId).filter((uid) => uid !== user.id),
    {
      type: "warning",
      title: `OD request ${request.code} was cancelled`,
      body: `${request.work} has been withdrawn by the requester.`,
      link: detailPath,
    },
  );

  ok(detailPath, "Request cancelled.");
}

export async function flagPrincipalAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const required = String(formData.get("required") ?? "0") === "1";
  const detailPath = `/portal/requests/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");

  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");
  if (!isStaffRole(user.role) && user.role !== "BEARER") {
    fail(detailPath, "Only a domain bearer or staff can set the principal signature flag.");
  }
  if (user.role === "BEARER") {
    const rows = await db
      .select({ id: odParticipants.id })
      .from(odParticipants)
      .where(and(eq(odParticipants.requestId, id), eq(odParticipants.domainId, user.domainId ?? "")))
      .limit(1);
    if (rows.length === 0) fail(detailPath, "You can only flag requests that include your domain.");
  }
  if (request.signatureState === "SIGNED") {
    fail(detailPath, "This request has already been signed.");
  }
  if (["CANCELLED", "REJECTED", "RETURNED"].includes(request.status)) {
    fail(detailPath, "This request is not active.");
  }

  await db
    .update(odRequests)
    .set({
      signatureState: required ? "REQUIRED" : "NOT_REQUIRED",
      flaggedById: required ? user.id : null,
      updatedAt: new Date(),
    })
    .where(eq(odRequests.id, id));
  await db.insert(odApprovals).values({
    requestId: id,
    actorId: user.id,
    stage: user.role === "BEARER" ? "DOMAIN" : "FACULTY",
    action: "FLAGGED",
    comment: required ? "Principal signature marked as required" : "Principal signature marked as not required",
  });
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "OD_PRINCIPAL_FLAG",
    entity: "od_request",
    entityId: id,
    meta: { code: request.code, required },
  });

  ok(detailPath, required ? "Principal signature marked as required." : "Principal signature flag removed.");
}

export async function approveDomainRowsAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const flagPrincipal = String(formData.get("flagPrincipal") ?? "") === "1";
  const detailPath = `/portal/requests/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");
  if (user.role !== "BEARER" && user.role !== "ADMIN") {
    fail(detailPath, "Only a domain office bearer can approve this stage.");
  }
  if (user.role === "BEARER" && !user.domainId) {
    fail(detailPath, "Your account is not assigned to a domain. Contact an admin.");
  }

  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");
  if (request.status !== "PENDING_DOMAIN") {
    fail(detailPath, "This request is not awaiting domain approval.");
  }

  const pendingRows = await db
    .select()
    .from(odParticipants)
    .where(and(eq(odParticipants.requestId, id), eq(odParticipants.status, "PENDING")));

  const targetRows =
    user.role === "BEARER"
      ? pendingRows.filter((row) => row.domainId === user.domainId && row.memberId !== user.id)
      : pendingRows.filter((row) => row.memberId !== user.id);

  if (targetRows.length === 0) {
    const ownPending = pendingRows.some(
      (row) =>
        row.memberId === user.id &&
        (user.role !== "BEARER" || row.domainId === user.domainId),
    );
    fail(
      detailPath,
      ownPending
        ? "You cannot approve your own OD row. Ask the faculty in-charge or an admin to approve it."
        : "There are no pending rows for your domain on this request.",
    );
  }

  const now = new Date();
  try {
    await db.transaction(async (tx) => {
      for (const row of targetRows) {
        await tx
          .update(odParticipants)
          .set({ status: "APPROVED", actedById: user.id, actedAt: now })
          .where(eq(odParticipants.id, row.id));
        await tx.insert(odApprovals).values({
          requestId: id,
          actorId: user.id,
          stage: "DOMAIN",
          action: "APPROVED",
          comment: `Approved ${row.name} (${row.rollNo})`,
        });
      }

      if (flagPrincipal) {
        await tx
          .update(odRequests)
          .set({
            signatureState: "REQUIRED",
            flaggedById: user.id,
            updatedAt: now,
          })
          .where(eq(odRequests.id, id));
        await tx.insert(odApprovals).values({
          requestId: id,
          actorId: user.id,
          stage: "DOMAIN",
          action: "FLAGGED",
          comment: "Principal signature marked as required",
        });
      }

      const remaining = await tx
        .select({ id: odParticipants.id })
        .from(odParticipants)
        .where(
          and(
            eq(odParticipants.requestId, id),
            eq(odParticipants.status, "PENDING"),
            ne(odParticipants.status, "REMOVED"),
          ),
        );

      if (remaining.length === 0) {
        await tx
          .update(odRequests)
          .set({ status: "PENDING_COORDINATOR", updatedAt: now })
          .where(eq(odRequests.id, id));
        await tx.insert(odApprovals).values({
          requestId: id,
          actorId: user.id,
          stage: "SYSTEM",
          action: "ALL_DOMAIN_APPROVED",
          comment: "Every participant row has domain approval",
        });
      }
      await tx.insert(auditLogs).values({
        actorId: user.id,
        action: "OD_DOMAIN_APPROVED",
        entity: "od_request",
        entityId: id,
        meta: { code: request.code, rows: targetRows.length, flagPrincipal },
      });
    });
  } catch (error) {
    fail(detailPath, errorMessage(error));
  }

  const after = await db
    .select({ status: odRequests.status })
    .from(odRequests)
    .where(eq(odRequests.id, id))
    .limit(1);

  if (after[0]?.status === "PENDING_COORDINATOR") {
    const staffIds = (await userIdsByRoles(["FACULTY", "ADMIN"])).filter((uid) => uid !== user.id);
    await notifyUsers(staffIds, {
      type: "approval",
      title: `Final approval needed — ${request.code}`,
      body: `${request.work} has all domain approvals and awaits the Faculty In-charge.`,
      link: detailPath,
    });
    if (request.createdById !== user.id) {
      await notifyUsers([request.createdById], {
        type: "info",
        title: `Domain approvals complete — ${request.code}`,
        body: `${request.work} is now with the Faculty In-charge for final approval.`,
        link: detailPath,
      });
    }
    ok(detailPath, "All domain approvals are complete. Sent to the Faculty In-charge.");
  }

  ok(detailPath, `Approved ${targetRows.length} row(s) for your domain.`);
}

export async function returnRequestAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const detailPath = `/portal/requests/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");
  if (reason.length < 3 || reason.length > 400) {
    fail(detailPath, "Give a short reason (3–400 characters) so the requester knows what to fix.");
  }

  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");

  const staff = isStaffRole(user.role);
  const bearer = user.role === "BEARER" && !!user.domainId;
  if (!staff && !bearer) fail(detailPath, "You cannot return this request.");

  if (bearer) {
    if (request.status !== "PENDING_DOMAIN") {
      fail(detailPath, "Domain bearers can only return requests during domain review.");
    }
    const rows = await db
      .select({ id: odParticipants.id })
      .from(odParticipants)
      .where(and(eq(odParticipants.requestId, id), eq(odParticipants.domainId, user.domainId!)))
      .limit(1);
    if (rows.length === 0) fail(detailPath, "This request does not include your domain.");
  } else if (!["PENDING_DOMAIN", "PENDING_COORDINATOR"].includes(request.status)) {
    fail(detailPath, "This request can no longer be returned.");
  }

  await db
    .update(odRequests)
    .set({ status: "RETURNED", returnReason: reason, updatedAt: new Date() })
    .where(eq(odRequests.id, id));
  await db.insert(odApprovals).values({
    requestId: id,
    actorId: user.id,
    stage: bearer ? "DOMAIN" : "FACULTY",
    action: "RETURNED",
    comment: reason,
  });
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "OD_RETURNED",
    entity: "od_request",
    entityId: id,
    meta: { code: request.code, reason },
  });

  if (request.createdById !== user.id) {
    await notifyUsers([request.createdById], {
      type: "warning",
      title: `OD request ${request.code} was returned`,
      body: reason,
      link: detailPath,
    });
  }

  ok(detailPath, "Request returned to the requester with your note.");
}

export async function facultyApproveAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const flagPrincipal = String(formData.get("flagPrincipal") ?? "") === "1";
  const comment = String(formData.get("comment") ?? "").trim();
  const detailPath = `/portal/requests/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");
  if (!isStaffRole(user.role)) {
    fail(detailPath, "Only the Faculty In-charge or an admin can give final approval.");
  }
  if (comment.length > 400) fail(detailPath, "Note must be 400 characters or fewer.");

  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");
  if (request.status !== "PENDING_COORDINATOR") {
    fail(detailPath, "This request is not awaiting faculty approval.");
  }

  const pending = await db
    .select({ id: odParticipants.id })
    .from(odParticipants)
    .where(and(eq(odParticipants.requestId, id), eq(odParticipants.status, "PENDING")));
  if (pending.length > 0) {
    fail(detailPath, "Some participant rows still lack domain approval.");
  }

  const now = new Date();
  try {
    await db.transaction(async (tx) => {
      await tx
        .update(odRequests)
        .set({
          status: "APPROVED",
          approvedAt: now,
          approvedById: user.id,
          signatureState: flagPrincipal ? "REQUIRED" : "NOT_REQUIRED",
          flaggedById: flagPrincipal ? user.id : null,
          updatedAt: now,
        })
        .where(eq(odRequests.id, id));
      await tx.insert(odApprovals).values({
        requestId: id,
        actorId: user.id,
        stage: "FACULTY",
        action: "FACULTY_APPROVED",
        comment:
          (comment || "Final OD approval granted") +
          (flagPrincipal ? " · Principal signature required" : " · Principal signature not required"),
      });
      await tx.insert(auditLogs).values({
        actorId: user.id,
        action: "OD_APPROVED",
        entity: "od_request",
        entityId: id,
        meta: { code: request.code, flagPrincipal },
      });
    });
  } catch (error) {
    fail(detailPath, errorMessage(error));
  }

  const participantRows = await db
    .select({ memberId: odParticipants.memberId })
    .from(odParticipants)
    .where(eq(odParticipants.requestId, id));
  const recipients = [
    ...participantRows.map((p) => p.memberId),
    request.createdById,
  ].filter((uid) => uid !== user.id);

  await notifyUsers(recipients, {
    type: "success",
    title: `OD approved — ${request.code}`,
    body: flagPrincipal
      ? `${request.work}: OD granted. The Faculty In-charge will print the sheet for the Principal's signature.`
      : `${request.work}: OD granted by the Faculty In-charge.`,
    link: detailPath,
  });

  ok(detailPath, "Final approval granted. All participants have been notified.");
}

export async function markSignedAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const detailPath = `/portal/requests/${id}`;
  if (!UUID_RE.test(id)) fail("/portal/requests", "Invalid request.");
  if (!isStaffRole(user.role)) {
    fail(detailPath, "Only the Faculty In-charge or an admin can record the Principal's signature.");
  }
  if (note.length > 400) fail(detailPath, "Note must be 400 characters or fewer.");

  const [request] = await db.select().from(odRequests).where(eq(odRequests.id, id)).limit(1);
  if (!request) fail("/portal/requests", "Request not found.");
  if (request.status !== "APPROVED") {
    fail(detailPath, "Only approved requests can be marked as signed.");
  }
  if (request.signatureState !== "REQUIRED") {
    fail(detailPath, "This request does not require a Principal's signature.");
  }

  const now = new Date();
  await db
    .update(odRequests)
    .set({
      signatureState: "SIGNED",
      signedAt: now,
      signedById: user.id,
      updatedAt: now,
    })
    .where(eq(odRequests.id, id));
  await db.insert(odApprovals).values({
    requestId: id,
    actorId: user.id,
    stage: "PRINCIPAL",
    action: "SIGNED",
    comment: note || "Printed sheet signed by the Principal and recorded by the Faculty In-charge",
  });
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "OD_SIGNED",
    entity: "od_request",
    entityId: id,
    meta: { code: request.code },
  });

  const participantRows = await db
    .select({ memberId: odParticipants.memberId })
    .from(odParticipants)
    .where(eq(odParticipants.requestId, id));
  const recipients = [...participantRows.map((p) => p.memberId), request.createdById].filter(
    (uid) => uid !== user.id,
  );
  await notifyUsers(recipients, {
    type: "success",
    title: `OD sheet signed — ${request.code}`,
    body: `${request.work}: the signed OD sheet has been recorded and archived.`,
    link: detailPath,
  });

  ok(detailPath, "Recorded as signed by the Principal. Participants notified.");
}
