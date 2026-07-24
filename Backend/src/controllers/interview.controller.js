const pdfParse=require("pdf-parse")
const {generateInterviewReport,generateResumePdf}=require("../services/ai.service")
const interviewReportModel=require("../models/interviewReport.model")









// async function generateInterViewReportController(req,res){
   
// if (!req.file) {
//     return res.status(400).json({
//         message: "Resume PDF is required"
//     });
// }



// const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();

// const { selfDescription, jobDescription } = req.body;

//     const interViewReportAi=await  generateInterviewReport({
//         resume:resumeContent.text,
//         selfDescription,
//         jobDescription
//     })
// const interviewReport = await interviewReportModel.create({
//     user: req.user.id,
//     resume: resumeContent.text,
//     selfDescription,
//     jobDescription,
//     title: interViewReportAi.title || "Software Engineer",
//     ...interViewReportAi
// });
//     res.status(201).json({
//         message:"Interview report genrated successfully",
//         interviewReport
//     })
// }





async function generateInterViewReportController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Resume PDF is required" });
    }

    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();

    const { selfDescription, jobDescription } = req.body;

    const interViewReportAi = await generateInterviewReport({
      resume: resumeContent.text,
      selfDescription,
      jobDescription
    });

    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
      title: interViewReportAi.title || "Software Engineer",
      ...interViewReportAi
    });

    return res.status(201).json({
      message: "Interview report generated successfully",
      interviewReport
    });

} catch (err) {
    console.error("generateInterViewReportController error:", err);

    const isOverloadOrNetwork =
        err?.status === 503 ||
        err?.error?.code === 503 ||
        err?.error?.status === 'UNAVAILABLE' ||
        err?.message === 'fetch failed';

    if (isOverloadOrNetwork) {
      return res.status(503).json({
        message: "AI service is currently busy or unreachable. Please try again in a moment."
      });
    }

    return res.status(500).json({
      message: "Something went wrong while generating the report."
    });
}

}












/**
 * @description Controller to get interview report by interviewId.
 */

async function getInterviewReportByIdController(req,res){
   const {interviewId} =req.params

   const interviewReport=await interviewReportModel.findOne({
    _id: interviewId, 
    user: req.user.id
   })

   if(!interviewReport){
    return res.status(404).json({
        message:"Interview report not found."
    })
   }
   res.status(200).json({
    message:"Interview report fetched successfully.",
    interviewReport
   })

}


/**
 * @description Controller to get all interview report of logged in user.
 */

async function getAllInterviewReportsController(req,res){
    const interviewReports = await interviewReportModel.find({
        user:req.user.id
    }).sort({ createdAt:-1}).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan"); // _v -> __v

    res.status(200).json({
        message:"Interview reports fetched successfully ",interviewReports
    })
}







/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */

async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.findById(interviewReportId)

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}





module.exports={

generateInterViewReportController, getInterviewReportByIdController,
getAllInterviewReportsController,
generateResumePdfController
}