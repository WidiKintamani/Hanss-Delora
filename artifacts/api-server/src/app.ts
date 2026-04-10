import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use((req: Request, res: Response, next: NextFunction) => {
  const startedAt = Date.now();
  const path = req.originalUrl?.split("?")[0] ?? req.path;

  res.on("finish", () => {
    logger.info(
      {
        method: req.method,
        path,
        statusCode: res.statusCode,
        responseTime: Date.now() - startedAt,
      },
      "HTTP request completed",
    );
  });

  next();
});
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
