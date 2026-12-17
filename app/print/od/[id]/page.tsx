import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PortalLoading } from "@/components/portal/chrome";
import { PrintButton } from "@/components/portal/print-button";
import { btnPrimary } from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { formatDateSheet } from "@/lib/dates";
import { isStaffRole } from "@/lib/od";
import { getRequestDetail } from "@/lib/queries";

export const metadata: Metadata = {
  title: "OD request form — print",
  robots: { index: false, follow: false },
};

type Params = Promise<{ id: string }>;

export default function PrintSheetPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <div className="od-page">
          <PortalLoading />
        </div>
      }
    >
      <PrintInner params={params} />
    </Suspense>
  );
}

function istFormDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

async function PrintInner({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  if (!isStaffRole(user.role)) {
    redirect(`/portal/requests/${id}`);
  }
  const detail = await getRequestDetail(id, user);
  if (!detail) notFound();
  const { request: req, participants } = detail;
  if (req.status !== "APPROVED") {
    redirect(
      `/portal/requests/${id}?error=${encodeURIComponent(
        "Only approved OD requests can be printed on the official sheet.",
      )}`,
    );
  }

  const rows = participants.filter((p) => p.status !== "REMOVED");
  const formDate = istFormDate(req.submittedAt);
  const generated = istFormDate(new Date());

  return (
    <div className="od-page">
      <div className="od-toolbar no-print">
        <div>
          <Link
            href={`/portal/requests/${id}`}
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-smoke transition hover:text-bone"
          >
            ← Back to request
          </Link>
          <p className="mt-1 text-sm font-medium text-bone">
            {req.code} · {req.work}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {req.signatureState === "SIGNED" ? (
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-200">
              Principal signed · recorded
            </span>
          ) : req.signatureState === "REQUIRED" ? (
            <span className="rounded-full border border-crimson/40 bg-crimson/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#e28d8d]">
              Principal signature required
            </span>
          ) : null}
          <PrintButton className={btnPrimary}>Print sheet</PrintButton>
        </div>
      </div>

      <article className="od-sheet">
        <Image
          src="/brand/od-letterhead.png"
          alt="Sri Shakthi Institute of Engineering and Technology — Media Guild"
          width={2389}
          height={655}
          sizes="794px"
          priority
          className="od-letterhead"
        />

        <h1 className="od-title">ON-DUTY REQUEST FORM</h1>

        <p className="od-date">DATE: {formDate}</p>

        <div className="od-to">
          <p>TO</p>
          <p style={{ paddingLeft: "5mm" }}>The Principal,</p>
          <p style={{ paddingLeft: "5mm" }}>
            Sri Shakthi Institute of Engineering and Technology,
          </p>
          <p style={{ paddingLeft: "5mm" }}>Coimbatore-641062.</p>
        </div>

        <p className="od-to" style={{ marginBottom: "3mm" }}>
          Respected Sir,
        </p>

        <p className="od-subject">
          Subject: Requesting on-duty for students listed below towards media work – Reg
        </p>

        <table className="od-table">
          <colgroup>
            <col style={{ width: "7%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "25%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "17%" }} />
          </colgroup>
          <thead>
            <tr>
              <th>S.NO</th>
              <th>ROLL NO</th>
              <th>STUDENTS NAME</th>
              <th>CLASS / YEAR</th>
              <th>WORK ENGAGED</th>
              <th>DATE OF ON DUTY</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p, index) => (
              <tr key={p.id}>
                <td className="center">{index + 1}.</td>
                <td className="center">{p.rollNo}</td>
                <td>{p.name}</td>
                <td className="center">
                  {p.classSection} / {p.yearOfStudy}
                </td>
                <td>{req.work}</td>
                <td className="center">{p.dates.map(formatDateSheet).join(" & ")}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="od-signatures">
          <div>
            <div className="od-sig-space" />
            <p className="od-sig-line">
              STUDENTS CO-ORDINATOR
              <br />
              MEDIA GUILD
            </p>
          </div>
          <div>
            <div className="od-sig-space" />
            <p className="od-sig-line">
              FACULTY IN-CHARGE
              <br />
              MEDIA GUILD
            </p>
          </div>
          <div>
            <div className="od-sig-space" />
            <p className="od-sig-line">PRINCIPAL</p>
          </div>
        </div>

        <div className="od-foot">
          <span>Portal ref: {req.code}</span>
          <span>
            {req.signatureState === "SIGNED"
              ? "Principal signed · copy on record"
              : req.signatureState === "REQUIRED"
                ? "Principal signature required"
                : "For office records"}
          </span>
          <span>Printed: {generated}</span>
        </div>
      </article>
    </div>
  );
}
