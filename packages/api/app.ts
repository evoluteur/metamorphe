import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import path from "path";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import routes from "./scripts/routes.ts";
import logger from "./scripts/utils/logger.ts";
import config from "./config.ts";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

if (config.trustProxy) {
  app.set("trust proxy", 1);
}

// - Cross origin requests: only from the sites in config.corsOrigins (w/
// - their cookies). Writes from other sites are refused.
// - Before the rate limit and the body parser, so their errors (429, 413)
//   have these headers too (else the browser only says "Failed to fetch").
const unsafeMethods = ["POST", "PUT", "PATCH", "DELETE"];
app.use(function (req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  const allowed = config.corsOrigins || [];
  const sameOrigin = origin === `${req.protocol}://${req.get("host")}`;
  if (origin && allowed.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Credentials", "true");
    res.header("Vary", "Origin");
  } else if (allowed.includes("*")) {
    res.header("Access-Control-Allow-Origin", "*");
  } else if (origin && !sameOrigin && unsafeMethods.includes(req.method)) {
    return res.status(403).json({ error: "Origin not allowed." });
  }
  res.header(
    "Access-Control-Allow-Methods",
    "GET,PUT,POST,PATCH,DELETE,OPTIONS",
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept",
  );
  next();
});

if (config.rateLimit) {
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: config.rateLimit,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );
}

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://unpkg.com"],
        styleSrc: ["'self'", "https://unpkg.com"],
        imgSrc: ["'self'", "data:", "https://unpkg.com"],
        connectSrc: ["'self'", "https://unpkg.com"],
      },
    },
  }),
);
// - bigger than the default (100kb) for the bulk inserts (import of a CSV)
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "./client", "public")));

// - REST server
app.use("/", routes);

// error handler
app.use(function (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  logger.logError(err);
  res.status((err as { status?: number }).status || 500).json({
    error:
      app.get("env") === "development"
        ? err instanceof Error
          ? err.message
          : String(err)
        : "Internal server error",
  });
});

export default app;
