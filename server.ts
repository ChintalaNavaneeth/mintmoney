import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // UPI Mandate Logic (Server-side to protect keys and ensure transaction integrity)
  app.post("/api/upi-mandate/release", async (req, res) => {
    // This would use the Supabase Service Role key to perform sensitive operations
    // 1. Verify gig completion
    // 2. Deduct commission
    // 3. Credit worker wallet
    // 4. Update gig status
    res.status(501).json({ error: "Not implemented yet - requires Supabase Service Role configuration" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mint Money server running on http://localhost:${PORT}`);
  });
}

startServer();
