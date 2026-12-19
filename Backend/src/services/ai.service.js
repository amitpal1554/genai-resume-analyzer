const { GoogleGenAI } =require("@google/genai")
const {z} =require("zod")
const {zodToJsonSchema}=require("zod-to-json-schema")

const ai = new GoogleGenAI({
   apiKey:process.env.GOOGLE_GENAI_API_KEY    
});

const skillGapSchema = z.object({
  skill: z.string().describe("The name of the skill in which a gap was found"),
  severity: z.enum(["low", "med", "high"]).describe("How severe this skill gap is for the target job"),
});

const preparationPlanSchema = z.object({
  day: z.number().describe("Day number in the preparation plan, starting from 1"),
  focus: z.string().describe("The main focus/topic for this day"),
  tasks: z.array(z.string()).describe("List of tasks to complete on this day"),
  resource: z.array(z.string()).describe("List of resources (links, books, docs) to use for this day"),
});

const interviewReportSchema=z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's matches the job description "),

    technicalQuestions:z.array(z.object({
        question:z.string().describe("The technical question can be asked in the interview"),
    intention:z.string().describe("The intention of interviewer behind asking this question"),
    answer:z.string().describe("how to answer this question ,what points to cover, what approach to take etc.")

    })).describe("Technical question that can be asked in interview along with their intention and how to answer them"),
    behavioralQuestions:z.array(z.object({

    question:z.string().describe("The technical question can be asked in the interview"),
    intention:z.string().describe("The intention of interviewer behind asking this question"),
    answer:z.string().describe("how to answer this question ,what points to cover, what approach to take etc.")

    })).describe("Behavioral questions that can be asked in the interview along with thier intention and how to answer them "),

    skillGaps: z.array(skillGapSchema).describe("List of skill gap in the candidate profile along with their severity"),

    preparationPlan: z.array(preparationPlanSchema).describe("Day-wise preparation plan to help the candidate get interview-ready"),
    title: z.string().describe("The title of the job for which the interview report is genrated"),

}) 

const interviewReportJsonSchema = {
    type: "object",
    properties: {
        matchScore: { type: "number" },
        title: { type: "string" },
        technicalQuestions: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    question: { type: "string" },
                    intention: { type: "string" },
                    answer: { type: "string" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        behavioralQuestions: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    question: { type: "string" },
                    intention: { type: "string" },
                    answer: { type: "string" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        skillGaps: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    skill: { type: "string" },
                    severity: { type: "string", enum: ["low", "med", "high"] }
                },
                required: ["skill", "severity"]
            }
        },
        preparationPlan: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    day: { type: "number" },
                    focus: { type: "string" },
                    tasks: { type: "array", items: { type: "string" } },
                    resource: { type: "array", items: { type: "string" } }
                },
                required: ["day", "focus", "tasks", "resource"]
            }
        }
    },
    required: ["matchScore", "title", "technicalQuestions", "behavioralQuestions", "skillGaps", "preparationPlan"]
};





function isRetryableError(err) {
    // Google API overload (503)
    if (err?.status === 503 || err?.error?.code === 503 || err?.error?.status === 'UNAVAILABLE') {
        return true;
    }
    // Network-level failures (timeout, connection issues)
    if (
        err?.message === 'fetch failed' ||
        err?.cause?.code === 'UND_ERR_HEADERS_TIMEOUT' ||
        err?.cause?.code === 'UND_ERR_CONNECT_TIMEOUT' ||
        err?.cause?.code === 'ECONNRESET' ||
        err?.cause?.code === 'ETIMEDOUT'
    ) {
        return true;
    }
    return false;
}

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const promt = `Generate an interview preparation report as a JSON object with EXACTLY this structure (this is an example — replace values, not the structure):

{
  "matchScore": 85,
  "title": "Full Stack Web Developer",
  "technicalQuestions": [
    { "question": "...", "intention": "...", "answer": "..." }
  ],
  "behavioralQuestions": [
    { "question": "...", "intention": "...", "answer": "..." }
  ],
  "skillGaps": [
    { "skill": "React.js", "severity": "high" }
  ],
  "preparationPlan": [
    { "day": 1, "focus": "...", "tasks": ["...", "..."], "resource": ["...", "..."] }
  ]
}

Important rules:
- matchScore must be a plain number (e.g. 85), NOT a string, NOT with a % sign.
- technicalQuestions and behavioralQuestions must be arrays of OBJECTS with keys: question, intention, answer. Do NOT return plain strings.
- skillGaps must be an array of OBJECTS with keys: skill, severity (severity must be one of: low, med, high).
- preparationPlan must be an array of OBJECTS with keys: day (number), focus, tasks (array of strings), resource (array of strings).

Candidate details:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}`;

    const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
    let lastErr;

    for (const modelName of models) {
        const maxRetries = 1;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {

     const response = await ai.models.generateContent({
    model: modelName,
    contents: promt,
    config: {
        responseMimeType: "application/json",
        responseSchema: interviewReportJsonSchema   // manual schema, zodToJsonSchema hata di
    }
});

                const parsed = JSON.parse(response.text);
                const validation = interviewReportSchema.safeParse(parsed);

                if (!validation.success) {
                    console.error(`${modelName} returned invalid structure:`, JSON.stringify(parsed));
                    console.error("Validation errors:", validation.error.issues);
                    throw new Error("SCHEMA_MISMATCH");
                }

                return validation.data;
} catch (err) {
    lastErr = err;
    const isSchemaMismatch = err.message === "SCHEMA_MISMATCH";
    const isQuotaExceeded = err?.status === 429 || err?.error?.code === 429 || err?.error?.status === 'RESOURCE_EXHAUSTED';
    const isRetryable = isRetryableError(err);

    // include isQuotaExceeded here so it doesn't throw before we get a chance to skip to next model
    if (!isSchemaMismatch && !isQuotaExceeded && !isRetryable) throw err;

    if (isQuotaExceeded) {
        console.warn(`${modelName} quota exhausted for today, trying next model immediately...`);
        break;
    }

    if (attempt < maxRetries) {
        const delay = 1000 * Math.pow(2, attempt);
        console.warn(`${modelName} failed (${err.message}), retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(res => setTimeout(res, delay));
    } else {
        console.warn(`${modelName} still failing after retries, trying next model...`);
    }
}
        }
    }
    throw lastErr;
}









async function generatePdfFromHtml(htmlContent) {
    const { default: puppeteer } = await import('puppeteer');
    let options = {};
    if (process.env.VERCEL) {
        const { default: chromium } = await import('@sparticuz/chromium');
        options = { args: chromium.args, executablePath: await chromium.executablePath(), headless: true };
    }
    const browser = await puppeteer.launch(options);
    try {
        const page = await browser.newPage();
        await page.setJavaScriptEnabled(false);
        await page.setRequestInterception(true);
        page.on('request', request => request.url().startsWith('data:') ? request.continue() : request.abort());
        await page.setContent(htmlContent, { waitUntil: "networkidle0" })

        const pdfBuffer = await page.pdf({
            format: "A4", margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        })

        return Buffer.from(pdfBuffer)
    } finally {
        await browser.close();
    }
}


async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumePdfSchema),
        }
    })


    const jsonContent = JSON.parse(response.text)

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer

}











module.exports={generateInterviewReport,generateResumePdf}
