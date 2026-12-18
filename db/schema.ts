import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", [
  "MEMBER",
  "BEARER",
  "FACULTY",
  "ADMIN",
]);

export const odStatus = pgEnum("od_status", [
  "PENDING_DOMAIN",
  "PENDING_COORDINATOR",
  "APPROVED",
  "RETURNED",
  "REJECTED",
  "CANCELLED",
]);

export const participantStatus = pgEnum("participant_status", [
  "PENDING",
  "APPROVED",
  "REMOVED",
]);

export const signatureState = pgEnum("signature_state", [
  "NOT_REQUIRED",
  "REQUIRED",
  "SIGNED",
]);

export const domains = pgTable("domains", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: userRole("role").notNull().default("MEMBER"),
    rollNo: text("roll_no").unique(),
    department: text("department").notNull().default(""),
    classSection: text("class_section").notNull().default(""),
    yearOfStudy: text("year_of_study").notNull().default(""),
    domainId: uuid("domain_id").references(() => domains.id, { onDelete: "set null" }),
    dashboardLayout: jsonb("dashboard_layout").$type<string[]>().notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_email_lower_idx").on(table.email)],
);

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tokenHash: text("token_hash").notNull().unique(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const counters = pgTable("counters", {
  key: text("key").primaryKey(),
  value: integer("value").notNull().default(0),
});

export const odRequests = pgTable("od_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  work: text("work").notNull(),
  venue: text("venue").notNull().default(""),
  purpose: text("purpose").notNull().default(""),
  createdById: uuid("created_by_id")
    .notNull()
    .references(() => users.id),
  status: odStatus("status").notNull().default("PENDING_DOMAIN"),
  signatureState: signatureState("signature_state").notNull().default("NOT_REQUIRED"),
  flaggedById: uuid("flagged_by_id").references(() => users.id, { onDelete: "set null" }),
  returnReason: text("return_reason"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  approvedById: uuid("approved_by_id").references(() => users.id, { onDelete: "set null" }),
  printedAt: timestamp("printed_at", { withTimezone: true }),
  signedAt: timestamp("signed_at", { withTimezone: true }),
  signedById: uuid("signed_by_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const odParticipants = pgTable(
  "od_participants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => odRequests.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => users.id),
    rollNo: text("roll_no").notNull(),
    name: text("name").notNull(),
    department: text("department").notNull().default(""),
    classSection: text("class_section").notNull().default(""),
    yearOfStudy: text("year_of_study").notNull().default(""),
    domainId: uuid("domain_id")
      .notNull()
      .references(() => domains.id),
    status: participantStatus("status").notNull().default("PENDING"),
    actedById: uuid("acted_by_id").references(() => users.id, { onDelete: "set null" }),
    actedAt: timestamp("acted_at", { withTimezone: true }),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("od_participants_request_member_idx").on(table.requestId, table.memberId)],
);

export const odParticipantDates = pgTable(
  "od_participant_dates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => odParticipants.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("od_participant_dates_unique_idx").on(table.participantId, table.date)],
);

export const odApprovals = pgTable("od_approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id")
    .notNull()
    .references(() => odRequests.id, { onDelete: "cascade" }),
  actorId: uuid("actor_id")
    .notNull()
    .references(() => users.id),
  stage: text("stage").notNull(),
  action: text("action").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull().default("info"),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  link: text("link").notNull().default("/portal"),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull().default(""),
  meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Domain = typeof domains.$inferSelect;
export type OdRequest = typeof odRequests.$inferSelect;
export type OdParticipant = typeof odParticipants.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type UserRole = (typeof userRole.enumValues)[number];
export type OdStatus = (typeof odStatus.enumValues)[number];
export type SignatureState = (typeof signatureState.enumValues)[number];
