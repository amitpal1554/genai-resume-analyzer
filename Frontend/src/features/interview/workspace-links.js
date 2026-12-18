export function dashboardReportPath(reportId, view = 'report') {
  const query = new URLSearchParams({ view, report: reportId });
  return `/dashboard?${query}`;
}
