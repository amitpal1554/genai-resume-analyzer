const express=require("express");
const authMiddleware=require("../middleware/auth.middleware")
const interviewController=require("../controllers/interview.controller")
const upload =require("../middleware/file.middleware")
const workspace = require("../controllers/interview-workspace.controller");



const interviewRouter=express.Router()


/**
 * @route POST /api/interview
 * @doscription generate new interview report on the basis of user self description, resume pdf and job description.
 * @access private 
 * 
 */

interviewRouter.post("/",authMiddleware.authUser,upload.single("resume"),workspace.startAnalysis)



/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId
 * @access private
 * 
 */

// interviewRouter.get("/interview/report/:interviewId", authMiddleware.authUser,interviewController.getInterviewReportByIdController)

interviewRouter.get(
  "/report/:interviewId",
  authMiddleware.authUser,
  interviewController.getInterviewReportByIdController
);



/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private 
 * 
 */

interviewRouter.get("/", authMiddleware.authUser,interviewController.getAllInterviewReportsController)




/**
 * @route GET /api/interview/resume/pdf
 * @description generate resume pdf on the basis of user self description, resume content and job description.
 * @access private
 */
interviewRouter.post("/resume/pdf/:interviewReportId", authMiddleware.authUser, interviewController.generateResumePdfController)





interviewRouter.post("/parse-resume", authMiddleware.authUser, upload.single("resume"), workspace.parseResume);
interviewRouter.post("/local-ai", authMiddleware.authUser, workspace.askLocalModel);
interviewRouter.patch("/report/:interviewId/:section", authMiddleware.authUser, workspace.saveReportSection);
interviewRouter.get("/mock-sessions", authMiddleware.authUser, workspace.listSessions);
interviewRouter.post("/mock-sessions", authMiddleware.authUser, workspace.saveSession);

module.exports=interviewRouter