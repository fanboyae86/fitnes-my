import type { Metadata } from "next";
import { getReports, getReportsCsvData } from "../actions";
import { ReportsPageClient } from "./ReportsPageClient";

export const metadata: Metadata = {
  title: "Звіти | ОФККТ Fitness",
  description: "Аналітика відвідуваності та популярності занять.",
};

export default async function AdminReportsPage() {
  const rawReports = await getReports();
  const reports = {
    ...rawReports,
    totalAttendance: rawReports.totalAttendance ?? 0,
    activeMemberships: rawReports.activeMemberships ?? 0,
  };

  async function exportCsvAction() {
    "use server";
    const rows = await getReportsCsvData();
    const header = "Клієнт,Email,Абонемент,Відвідувань,Остання дата";
    const body = rows
      .map(
        (r) =>
          `"${(r.full_name || "").replace(/"/g, '""')}","${(r.email || "").replace(/"/g, '""')}","${(r.subscription || "").replace(/"/g, '""')}",${r.visits},"${r.last_date}"`
      )
      .join("\n");
    return header + "\n" + body;
  }

  return (
    <ReportsPageClient
      reports={reports}
      exportCsvAction={exportCsvAction}
    />
  );
}
