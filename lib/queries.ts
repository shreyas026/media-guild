import "server-only";
import { and, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  domains,
  notifications,
  odApprovals,
  odParticipantDates,
  odParticipants,
  odRequests,
  users,
} from "@/db/schema";
import type { SessionUser } from "@/lib/auth";
import { isBearerRole, isStaffRole } from "@/lib/od";

export type RequestListItem = {
  id: string;
  code: string;
  work: string;
  venue: string;
  status: typeof odRequests.$inferSelect.status;
  signatureState: typeof odRequests.$inferSelect.signatureState;
  submittedAt: Date;
  approvedAt: Date | null;
  signedAt: Date | null;
  creatorName: string;
  participantCount: number;
  pendingCount: number;
  firstDate: string | null;
  lastDate: string | null;
};

function visibilityCondition(user: SessionUser) {
  if (isStaffRole(user.role)) return undefined;
  if (isBearerRole(user.role) && user.domainId) {
    const domainRequestIds = db
      .select({ id: odParticipants.requestId })
      .from(odParticipants)
      .where(eq(odParticipants.domainId, user.domainId));
    return or(eq(odRequests.createdById, user.id), inArray(odRequests.id, domainRequestIds));
  }
  const myRequestIds = db
    .select({ id: odParticipants.requestId })
    .from(odParticipants)
    .where(eq(odParticipants.memberId, user.id));
  return or(eq(odRequests.createdById, user.id), inArray(odRequests.id, myRequestIds));
}

const listColumns = {
  id: odRequests.id,
  code: odRequests.code,
  work: odRequests.work,
  venue: odRequests.venue,
  status: odRequests.status,
  signatureState: odRequests.signatureState,
  submittedAt: odRequests.submittedAt,
  approvedAt: odRequests.approvedAt,
  signedAt: odRequests.signedAt,
  creatorName: users.name,
  participantCount: sql<number>`(select count(*)::int from ${odParticipants} where ${odParticipants.requestId} = ${odRequests.id} and ${odParticipants.status} <> 'REMOVED')`,
  pendingCount: sql<number>`(select count(*)::int from ${odParticipants} where ${odParticipants.requestId} = ${odRequests.id} and ${odParticipants.status} = 'PENDING')`,
  firstDate: sql<string | null>`(select min(${odParticipantDates.date}) from ${odParticipantDates} inner join ${odParticipants} on ${odParticipants.id} = ${odParticipantDates.participantId} where ${odParticipants.requestId} = ${odRequests.id})`,
  lastDate: sql<string | null>`(select max(${odParticipantDates.date}) from ${odParticipantDates} inner join ${odParticipants} on ${odParticipants.id} = ${odParticipantDates.participantId} where ${odParticipants.requestId} = ${odRequests.id})`,
};

export async function listVisibleRequests(
  user: SessionUser,
  opts: { status?: string; limit?: number } = {},
): Promise<RequestListItem[]> {
  const conditions = [];
  const visibility = visibilityCondition(user);
  if (visibility) conditions.push(visibility);
  if (opts.status) {
    conditions.push(eq(odRequests.status, opts.status as RequestListItem["status"]));
  }
  const query = db
    .select(listColumns)
    .from(odRequests)
    .innerJoin(users, eq(odRequests.createdById, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(odRequests.createdAt));
  const rows = opts.limit ? await query.limit(opts.limit) : await query;
  return rows;
}

export async function getUnreadCount(userId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
  return row?.count ?? 0;
}

export async function getDashboardCounts(user: SessionUser) {
  const visible = await listVisibleRequests(user);
  const byStatus = (status: string) => visible.filter((r) => r.status === status).length;
  const myPendingApprovalRows =
    user.role === "BEARER" && user.domainId
      ? await db
          .select({ count: sql<number>`count(*)::int` })
          .from(odParticipants)
          .innerJoin(odRequests, eq(odParticipants.requestId, odRequests.id))
          .where(
            and(
              eq(odParticipants.domainId, user.domainId),
              eq(odParticipants.status, "PENDING"),
              eq(odRequests.status, "PENDING_DOMAIN"),
              sql`${odParticipants.memberId} <> ${user.id}`,
            ),
          )
      : [];
  return {
    visible,
    total: visible.length,
    pendingDomain: byStatus("PENDING_DOMAIN"),
    pendingCoordinator: byStatus("PENDING_COORDINATOR"),
    approved: byStatus("APPROVED"),
    awaitingSignature: visible.filter(
      (r) => r.status === "APPROVED" && r.signatureState === "REQUIRED",
    ).length,
    signed: visible.filter((r) => r.signatureState === "SIGNED").length,
    returned: byStatus("RETURNED"),
    myPendingApprovalRows: myPendingApprovalRows[0]?.count ?? 0,
  };
}

export async function getRequestDetail(id: string, user: SessionUser) {
  const creator = alias(users, "creator");
  const actor = alias(users, "actor");
  const [requestRow] = await db
    .select({
      request: odRequests,
      creatorName: creator.name,
      creatorEmail: creator.email,
      creatorRole: creator.role,
      flaggedByName: sql<string | null>`(select name from ${users} where ${users.id} = ${odRequests.flaggedById})`,
      approvedByName: sql<string | null>`(select name from ${users} where ${users.id} = ${odRequests.approvedById})`,
      signedByName: sql<string | null>`(select name from ${users} where ${users.id} = ${odRequests.signedById})`,
    })
    .from(odRequests)
    .innerJoin(creator, eq(odRequests.createdById, creator.id))
    .where(eq(odRequests.id, id))
    .limit(1);
  if (!requestRow) return null;

  const participantRows = await db
    .select({
      participant: odParticipants,
      domainName: domains.name,
      domainSlug: domains.slug,
      actedByName: actor.name,
    })
    .from(odParticipants)
    .innerJoin(domains, eq(odParticipants.domainId, domains.id))
    .leftJoin(actor, eq(odParticipants.actedById, actor.id))
    .where(eq(odParticipants.requestId, id))
    .orderBy(odParticipants.rollNo, odParticipants.name);

  const participantIds = participantRows.map((p) => p.participant.id);
  const dateRows = participantIds.length
    ? await db
        .select({ participantId: odParticipantDates.participantId, date: odParticipantDates.date })
        .from(odParticipantDates)
        .where(inArray(odParticipantDates.participantId, participantIds))
        .orderBy(odParticipantDates.date)
    : [];

  const approvalRows = await db
    .select({
      approval: odApprovals,
      actorName: actor.name,
      actorRole: actor.role,
    })
    .from(odApprovals)
    .innerJoin(actor, eq(odApprovals.actorId, actor.id))
    .where(eq(odApprovals.requestId, id))
    .orderBy(desc(odApprovals.createdAt), desc(odApprovals.id));

  const participants = participantRows.map((p) => ({
    ...p.participant,
    domainName: p.domainName,
    domainSlug: p.domainSlug,
    actedByName: p.actedByName,
    dates: dateRows.filter((d) => d.participantId === p.participant.id).map((d) => d.date),
  }));

  const isStaff = isStaffRole(user.role);
  const canView =
    isStaff ||
    requestRow.request.createdById === user.id ||
    participants.some((p) => p.memberId === user.id) ||
    (isBearerRole(user.role) &&
      !!user.domainId &&
      participants.some((p) => p.domainId === user.domainId));

  return {
    request: requestRow.request,
    creatorName: requestRow.creatorName,
    creatorEmail: requestRow.creatorEmail,
    creatorRole: requestRow.creatorRole,
    flaggedByName: requestRow.flaggedByName,
    approvedByName: requestRow.approvedByName,
    signedByName: requestRow.signedByName,
    participants,
    approvals: approvalRows.map((a) => ({
      ...a.approval,
      actorName: a.actorName,
      actorRole: a.actorRole,
    })),
    canView,
  };
}

export async function getPickerMembers() {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      rollNo: users.rollNo,
      department: users.department,
      classSection: users.classSection,
      yearOfStudy: users.yearOfStudy,
      domainId: users.domainId,
      domainName: domains.name,
    })
    .from(users)
    .innerJoin(domains, eq(users.domainId, domains.id))
    .where(and(eq(users.role, "MEMBER"), eq(users.isActive, true)))
    .orderBy(domains.name, users.name);
  return rows;
}

export type DomainQueueItem = RequestListItem & {
  myPendingCount: number;
  includesOwnRow: boolean;
};

export async function getDomainQueue(user: SessionUser): Promise<DomainQueueItem[]> {
  const requests = await listVisibleRequests(user);
  if (user.role === "ADMIN") {
    return requests
      .filter((r) => r.status === "PENDING_DOMAIN" && r.pendingCount > 0)
      .map((r) => ({ ...r, myPendingCount: r.pendingCount, includesOwnRow: false }));
  }
  if (user.role !== "BEARER" || !user.domainId) return [];
  const pendingRows = await db
    .select({
      requestId: odParticipants.requestId,
      memberId: odParticipants.memberId,
    })
    .from(odParticipants)
    .innerJoin(odRequests, eq(odParticipants.requestId, odRequests.id))
    .where(
      and(
        eq(odParticipants.domainId, user.domainId),
        eq(odParticipants.status, "PENDING"),
        eq(odRequests.status, "PENDING_DOMAIN"),
      ),
    );
  const counts = new Map<string, { count: number; own: boolean }>();
  for (const row of pendingRows) {
    const entry = counts.get(row.requestId) ?? { count: 0, own: false };
    if (row.memberId !== user.id) entry.count += 1;
    if (row.memberId === user.id) entry.own = true;
    counts.set(row.requestId, entry);
  }
  return requests
    .filter((r) => r.status === "PENDING_DOMAIN" && counts.has(r.id))
    .map((r) => ({
      ...r,
      myPendingCount: counts.get(r.id)?.count ?? 0,
      includesOwnRow: counts.get(r.id)?.own ?? false,
    }));
}

export async function getMemberById(id: string) {
  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      rollNo: users.rollNo,
      department: users.department,
      classSection: users.classSection,
      yearOfStudy: users.yearOfStudy,
      domainId: users.domainId,
      isActive: users.isActive,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return row ?? null;
}

export async function listDomains() {
  return db.select().from(domains).orderBy(domains.name);
}

export type RecordExportRow = {
  code: string;
  work: string;
  venue: string;
  status: string;
  signatureState: string;
  submittedAt: Date;
  approvedAt: Date | null;
  signedAt: Date | null;
  creatorName: string;
  participantName: string;
  rollNo: string;
  classSection: string;
  yearOfStudy: string;
  department: string;
  domainName: string;
  dates: string | null;
};

export async function getRecordsForExport(opts: { status?: string; q?: string } = {}) {
  const conditions = [];
  if (opts.status) {
    conditions.push(eq(odRequests.status, opts.status as RequestListItem["status"]));
  }
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(
        sql`${odRequests.code} ilike ${like}`,
        sql`${odRequests.work} ilike ${like}`,
        sql`${users.name} ilike ${like}`,
      ),
    );
  }
  const rows = await db
    .select({
      code: odRequests.code,
      work: odRequests.work,
      venue: odRequests.venue,
      status: odRequests.status,
      signatureState: odRequests.signatureState,
      submittedAt: odRequests.submittedAt,
      approvedAt: odRequests.approvedAt,
      signedAt: odRequests.signedAt,
      creatorName: users.name,
      participantName: odParticipants.name,
      rollNo: odParticipants.rollNo,
      classSection: odParticipants.classSection,
      yearOfStudy: odParticipants.yearOfStudy,
      department: odParticipants.department,
      domainName: domains.name,
      dates: sql<string | null>`(select string_agg(${odParticipantDates.date}, '; ' order by ${odParticipantDates.date}) from ${odParticipantDates} where ${odParticipantDates.participantId} = ${odParticipants.id})`,
    })
    .from(odRequests)
    .innerJoin(users, eq(odRequests.createdById, users.id))
    .innerJoin(odParticipants, eq(odParticipants.requestId, odRequests.id))
    .innerJoin(domains, eq(odParticipants.domainId, domains.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(odRequests.createdAt), odRequests.code, odParticipants.rollNo, odParticipants.name);
  return rows;
}

export async function listMembersWithDomains() {
  const rows = await db
    .select({
      user: {
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        rollNo: users.rollNo,
        department: users.department,
        classSection: users.classSection,
        yearOfStudy: users.yearOfStudy,
        domainId: users.domainId,
        isActive: users.isActive,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      },
      domainName: domains.name,
    })
    .from(users)
    .leftJoin(domains, eq(users.domainId, domains.id))
    .orderBy(users.role, users.name);
  return rows;
}

export async function listDomainsWithCounts() {
  const rows = await db
    .select({
      domain: domains,
      memberCount: sql<number>`(select count(*)::int from ${users} where ${users.domainId} = ${domains.id} and ${users.role} = 'MEMBER' and ${users.isActive} = true)`,
      bearerNames: sql<string | null>`(select string_agg(${users.name}, ', ' order by ${users.name}) from ${users} where ${users.domainId} = ${domains.id} and ${users.role} = 'BEARER' and ${users.isActive} = true)`,
    })
    .from(domains)
    .orderBy(domains.name);
  return rows;
}

export async function getNotifications(userId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(100);
}

export async function getApprovedRequestsForRecords(opts: { status?: string; q?: string } = {}) {
  const conditions = [];
  if (opts.status) {
    conditions.push(eq(odRequests.status, opts.status as RequestListItem["status"]));
  }
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(
        sql`${odRequests.code} ilike ${like}`,
        sql`${odRequests.work} ilike ${like}`,
        sql`${users.name} ilike ${like}`,
      ),
    );
  }
  const rows = await db
    .select(listColumns)
    .from(odRequests)
    .innerJoin(users, eq(odRequests.createdById, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(odRequests.createdAt));
  return rows;
}
