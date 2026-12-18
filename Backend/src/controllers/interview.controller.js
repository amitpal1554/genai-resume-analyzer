const { generateResumePdf } = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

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

    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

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

getInterviewReportByIdController,
getAllInterviewReportsController,
generateResumePdfController
}