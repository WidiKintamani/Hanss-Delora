import { Router, Request, Response } from "express";
import { logger } from "../lib/logger";

const deloraRouter = Router();

async function deloraProxyHandler(req: Request, res: Response) {
  try {
    const rawPath = req.path.replace(/^\/delora/, '') || '/';
    const queryString = new URLSearchParams(req.query as Record<string, string>).toString();
    const url = `https://api.delora.build/v1${rawPath}${queryString ? "?" + queryString : ""}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Accept": "application/json",
    };

    const apiKey = req.header("x-api-key") || process.env.DELORA_API_KEY;
    if (apiKey) {
      headers["x-api-key"] = apiKey;
    }

    const response = await fetch(url, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
    });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    return res.json(data);
  } catch (err) {
    logger.error({ err }, "Delora proxy error");
    return res.status(500).json({ error: "Proxy server error" });
  }
}

deloraRouter.use("/delora", deloraProxyHandler);

export default deloraRouter;
