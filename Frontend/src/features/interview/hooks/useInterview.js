// import { useContext,useEffect } from "react";
// import {
//   getAllInterviewReports,
//   genrateInterviewReport,
//   getInterviewReportById,
// } from "../services/interview.api";

// import { InterviewContext } from "../interview.context";
// import {useParams} from "react-router"



// export const useInterview = () => {
//   const context = useContext(InterviewContext);
//   const interviewId=useParams()

//   if (!context) {
//     throw new Error(
//       "useInterview must be used within an InterviewProvider"
//     );
//   }

//   const {
//     loading,
//     setLoading,
//     report,
//     setReport,
//     reports,
//     setReports,
//   } = context;

//   // Generate Interview Report
// const generateReport = async ({
//   jobDescription,
//   selfDescription,
//   resumeFile,
// }) => {
//   setLoading(true);

//   let response = null;

//   try {
//     response = await genrateInterviewReport({
//       jobDescription,
//       selfDescription,
//       resumeFile,
//     });

//     setReport(response.interviewReport);
//   } catch (error) {
//     console.log(error);
//   } finally {
//     setLoading(false);
//   }

//   return response?.interviewReport;
// };

//   // Get Report By ID
//   const getReportById = async (interviewId) => {
//     setLoading(true);

//     let response=null

//     try {
//       response = await getInterviewReportById(interviewId);
//       setReport(response.interviewReport);
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setLoading(false);
//     }
//     return response?.interviewReport;
//   };

//   // Get All Reports
//   const getReports = async () => {
//     setLoading(true);
//     let response=null

//     try {
//        response = await getAllInterviewReports();
//       setReports(response.interviewReports);
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setLoading(false);
//     }
//     return response.interviewReports

//   };


// useEffect(() =>{
//   if(interviewId){
//     getReportById(interviewId)
//   }else{
//     getReports()
//   }

// },interviewId)


//   return {
//     loading,
//     report,
//     reports,
//     generateReport,
//     getReportById,
//     getReports,
//   };
// };



import { useContext } from "react";
import {
  genrateInterviewReport,
  generateResumePdf
} from "../services/interview.api";

import { InterviewContext } from "../interview.context";
import { useQueryClient } from '@tanstack/react-query';
import { reportQuery, reportsQuery } from '../services/queries';

export const useInterview = () => {
  const client = useQueryClient();
  const context = useContext(InterviewContext);

  if (!context) {
    throw new Error(
      "useInterview must be used within an InterviewProvider"
    );
  }

  const {
    loading,
    setLoading,
    generating,
    setGenerating,
    generationLock,
    reports,
    setReports,
  } = context;

  const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
    if (generationLock.current) return null;

    generationLock.current = true;
    setGenerating(true);
    try {
      const { interviewReport } = await genrateInterviewReport({ jobDescription, selfDescription, resumeFile });
      if (!interviewReport?._id) throw new Error("Analysis response did not contain a report ID.");
      client.setQueryData(reportQuery(interviewReport._id).queryKey, interviewReport);
      await client.cancelQueries({ queryKey: reportsQuery.queryKey });
      client.setQueryData(reportsQuery.queryKey, previous => previous && [interviewReport, ...previous]);
      client.invalidateQueries({ queryKey: reportsQuery.queryKey });
      return interviewReport;
    } finally {
      generationLock.current = false;
      setGenerating(false);
    }
  };

  // Get All Reports
  const getReports = async () => {
    setLoading(true);
    let response = null;
    try {
      response = { interviewReports: await client.fetchQuery(reportsQuery) };
      setReports(response.interviewReports);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
    return response?.interviewReports;
  };







  const getResumePdf = async (interviewReportId) => {
    const pdf = await generateResumePdf({ interviewReportId });
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resume_${interviewReportId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return {
    loading,
    generating,
    reports,
    generateReport,
    getReports,
    getResumePdf
  };
};
