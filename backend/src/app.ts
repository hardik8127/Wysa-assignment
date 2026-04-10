import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { connectDB } from "./db";
import adminRouter from "./routes/admin";
import conversationRouter from "./routes/conversation";
import { AppError } from "./services/flowService";

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    "https://wysa-2b3b2867e618.herokuapp.com",
    "https://wysa-conversation-app-45f1fdda9408.herokuapp.com",
  ],
}));
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/admin", adminRouter);
app.use("/api/conversation", conversationRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, error: err.message });
  }
  if (err instanceof Error) {
    console.error(err);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
  res.status(500).json({ success: false, error: "Unknown error" });
});

const PORT = process.env.PORT ?? 3000;

async function bootstrap() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Health check: GET http://localhost:${PORT}/health`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

bootstrap();
