import { type Request, type Response, type NextFunction } from "express";

const PUBLIC_PATHS = ["/api/healthz"];

export function apiKeyMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (PUBLIC_PATHS.includes(req.path)) {
    return next();
  }

  const apiKey = process.env["API_KEY"];
  if (!apiKey) {
    return next();
  }

  const fromHeader = req.headers["x-api-key"] as string | undefined;
  const fromBearer = (req.headers["authorization"] ?? "").replace(/^Bearer\s+/i, "");
  const fromQuery = req.query["api_key"] as string | undefined;

  const provided = fromHeader ?? (fromBearer || undefined) ?? fromQuery;

  if (!provided || provided !== apiKey) {
    res.status(401).json({
      error: "Unauthorized",
      message: "API key inválida ou não fornecida. Use o header X-API-Key ou Authorization: Bearer <key>.",
    });
    return;
  }

  next();
}
