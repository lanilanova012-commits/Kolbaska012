import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import rateLimit from "express-rate-limit";

// Import modular routers
import chatRouter from "./src/server/routes/chat";
import storytellerRouter from "./src/server/routes/storyteller";
import thoughtsRouter from "./src/server/routes/thoughts";
import evaluateProfilePhotoRouter from "./src/server/routes/evaluate-profile-photo";
import evaluateAppearanceTextRouter from "./src/server/routes/evaluate-appearance-text";
import generateHeroineReplyRouter from "./src/server/routes/generate-heroine-reply";
import generateHeroineChatReplyRouter from "./src/server/routes/generate-heroine-chat-reply";
import interactiveSeductionRouter from "./src/server/routes/interactive-seduction";
import evaluateOutfitReactionRouter from "./src/server/routes/evaluate-outfit-reaction";
import healthRouter from "./src/server/routes/health";

dotenv.config();

// Rate limiter configuration constants
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window
const RATE_LIMIT_MAX_REQUESTS = 30;     // Max 30 requests per IP per minute

// Wrap the Express server startup in an async function to prevent top-level await errors in CJS builds
async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  const PORT = 3000;

  // Set up body parsing with generous limits for image/audio base64 uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Configure rate limiting for /api/* endpoints
  const apiLimiter = rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
      const xForwardedFor = req.headers["x-forwarded-for"];
      if (typeof xForwardedFor === "string") {
        return xForwardedFor.split(",")[0].trim();
      }
      return req.socket.remoteAddress || req.ip || "unknown-ip";
    },
    handler: (req, res, next, options) => {
      const retryAfter = Math.ceil(RATE_LIMIT_WINDOW_MS / 1000);
      res.status(429).json({
        code: "RATE_LIMITED",
        message: "Превышен лимит запросов. Пожалуйста, подождите.",
        retryAfter: retryAfter
      });
    }
  });

  app.use("/api/", apiLimiter);

  // Configure API Protection Middleware
  const appAccessToken = process.env.APP_ACCESS_TOKEN;
  if (!appAccessToken) {
    console.warn("⚠️ [WARNING] APP_ACCESS_TOKEN is not set in the environment! API protection is currently DISABLED for local development.");
  } else {
    console.log("🔒 API protection is enabled with APP_ACCESS_TOKEN validation.");
  }

  app.use("/api", (req, res, next) => {
    // Exclude health check from authorization
    if (req.path === "/health") {
      return next();
    }

    if (!appAccessToken) {
      if (process.env.NODE_ENV !== "production") {
        return next();
      } else {
        return res.status(401).json({
          code: "UNAUTHORIZED",
          message: "API-защита включена в режиме production, но переменная окружения APP_ACCESS_TOKEN не задана."
        });
      }
    }

    const token = req.headers["x-app-token"];
    if (!token || token !== appAccessToken) {
      return res.status(401).json({
        code: "UNAUTHORIZED",
        message: "Доступ отклонен: Недействительный или отсутствующий токен авторизации (X-App-Token)."
      });
    }

    next();
  });

  // Mount API routers
  app.use("/api", chatRouter);
  app.use("/api", storytellerRouter);
  app.use("/api", thoughtsRouter);
  app.use("/api", evaluateProfilePhotoRouter);
  app.use("/api", evaluateAppearanceTextRouter);
  app.use("/api", generateHeroineReplyRouter);
  app.use("/api", generateHeroineChatReplyRouter);
  app.use("/api", interactiveSeductionRouter);
  app.use("/api", evaluateOutfitReactionRouter);
  app.use("/api", healthRouter);

  // Configure Vite middleware or serve built frontend
  const distPath = path.join(process.cwd(), "dist");

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

// Start the full-stack server
startServer().catch((err) => {
  console.log("Server initialization error:", err);
});
