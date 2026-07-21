import express from "express";
import { apiKey } from "../lib/gemini";

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!apiKey });
});

export default router;
