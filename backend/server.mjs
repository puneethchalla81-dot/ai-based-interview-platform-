import { createServer as createHttpServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultDataFile = fileURLToPath(new URL("./data/interviews.json", import.meta.url));
const validDifficulties = new Set(["Easy", "Medium", "Hard"]);

function readInterviews(dataFile) {
  if (!existsSync(dataFile)) {
    mkdirSync(dirname(dataFile), { recursive: true });
    writeFileSync(dataFile, "[]\n", "utf8");
  }

  const parsed = JSON.parse(readFileSync(dataFile, "utf8"));
  if (!Array.isArray(parsed)) {
    throw new Error("Interview data must be a JSON array.");
  }
  return parsed;
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > 1024 * 1024) {
      const error = new Error("Request body must be smaller than 1 MB.");
      error.statusCode = 413;
      throw error;
    }
  }

  try {
    return JSON.parse(body);
  } catch {
    const error = new Error("Request body must contain valid JSON.");
    error.statusCode = 400;
    throw error;
  }
}

function validateInterview(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "Interview must be a JSON object.";
  }
  if (typeof value.role !== "string" || value.role.trim().length < 1 || value.role.trim().length > 100) {
    return "Role must be between 1 and 100 characters.";
  }
  if (!validDifficulties.has(value.difficulty)) {
    return "Difficulty must be Easy, Medium, or Hard.";
  }
  if (!Number.isInteger(value.durationMinutes) || value.durationMinutes < 1 || value.durationMinutes > 180) {
    return "Duration must be a whole number between 1 and 180 minutes.";
  }
  if (!Array.isArray(value.answers) || value.answers.length > 20 ||
      value.answers.some((answer) => typeof answer !== "string" || answer.length > 5000)) {
    return "Answers must be an array of up to 20 text responses, each at most 5,000 characters.";
  }
  return null;
}

export function createServer({ dataFile = defaultDataFile } = {}) {
  const resolvedDataFile = resolve(dataFile);
  const interviews = readInterviews(resolvedDataFile);

  return createHttpServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost");

      if (request.method === "GET" && url.pathname === "/api/health") {
        sendJson(response, 200, { status: "ok" });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/interviews") {
        sendJson(response, 200, [...interviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/dashboard") {
        const totalPracticeMinutes = interviews.reduce((total, interview) => total + interview.durationMinutes, 0);
        const scoredInterviews = interviews.filter((interview) => Number.isFinite(interview.score));
        const averageScore = scoredInterviews.length
          ? Math.round(scoredInterviews.reduce((total, interview) => total + interview.score, 0) / scoredInterviews.length)
          : null;
        sendJson(response, 200, {
          sessionCount: interviews.length,
          averageScore,
          totalPracticeMinutes,
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/interviews") {
        const input = await readJsonBody(request);
        const validationError = validateInterview(input);
        if (validationError) {
          sendJson(response, 400, { error: validationError });
          return;
        }

        const interview = {
          id: crypto.randomUUID(),
          role: input.role.trim(),
          difficulty: input.difficulty,
          durationMinutes: input.durationMinutes,
          answers: input.answers,
          answerCount: input.answers.length,
          createdAt: new Date().toISOString(),
        };
        interviews.push(interview);
        writeFileSync(resolvedDataFile, `${JSON.stringify(interviews, null, 2)}\n`, "utf8");
        sendJson(response, 201, interview);
        return;
      }

      sendJson(response, 404, { error: "Route not found." });
    } catch (error) {
      const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
      if (statusCode === 500) {
        console.error("API request failed:", error);
      }
      if (response.headersSent) {
        response.destroy(error);
      } else {
        sendJson(response, statusCode, { error: statusCode === 500 ? "Internal server error." : error.message });
      }
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }
  const server = createServer();
  server.listen(port, process.env.HOST ?? "127.0.0.1", () => {
    console.log(`InterviewOS API listening at http://${process.env.HOST ?? "127.0.0.1"}:${port}`);
  });
}
