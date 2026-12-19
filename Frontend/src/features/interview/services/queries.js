import { getAllInterviewReports, getInterviewReportById, getMockSessions } from './interview.api';

export const reportsQuery = {
  queryKey: ['reports'],
  queryFn: async () => (await getAllInterviewReports()).interviewReports,
};

export const sessionsQuery = {
  queryKey: ['sessions'],
  queryFn: async () => (await getMockSessions()).sessions,
};

export function reportQuery(id) {
  return {
    queryKey: ['report', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { interviewReport } = await getInterviewReportById(id);
      if (!interviewReport) throw new Error('Missing report');
      return interviewReport;
    },
  };
}
