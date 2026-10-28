/**
 * Quit Smoking Coach — Auth API (Twilio Verify)
 *
 * Holds Twilio secrets server-side. The mobile app only calls:
 *   POST /auth/otp/start   { phone }
 *   POST /auth/otp/verify  { phone, code }
 *   POST /auth/session/refresh  (Authorization: Bearer <token>)
 *
 * Run:  cp .env.example .env  → fill Twilio + JWT_SECRET → npm install → npm run dev
 *
 * Hardening notes (audit S-01 / S-06):
 *  - Per-IP and per-phone rate limits to reduce SMS pumping
 *  - JWT_SECRET minimum length check
 *  - CORS restricted when CORS_ORIGINS is set
 *  - Short-lived tokens recommended; refresh exists but should be paired with revocation in production
 */
import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import twilio from "twilio";

const {
  PORT = "8787",
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_VERIFY_SERVICE_SID,
  JWT_SECRET,
  JWT_EXPIRES_IN = "7d", // shortened from 30d; still renewable via /refresh
  CORS_ORIGINS = "",
  NODE_ENV = "development",
  // Optional allow-list of E.164 country prefixes, e.g. "+1,+44,+61"
  ALLOWED_COUNTRY_PREFIXES = "",
} = process.env;

function required(name, value) {
  if (!value) {
    console.error(`[auth-api] Missing required env: ${name}`);
    process.exit(1);
  }
}

required("TWILIO_ACCOUNT_SID", TWILIO_ACCOUNT_SID);
required("TWILIO_AUTH_TOKEN", TWILIO_AUTH_TOKEN);
required("TWILIO_VERIFY_SERVICE_SID", TWILIO_VERIFY_SERVICE_SID);
required("JWT_SECRET", JWT_SECRET);

if (String(JWT_SECRET).length < 32) {
  console.error(
    "[auth-api] JWT_SECRET must be at least 32 characters. Generate with: openssl rand -hex 32"
  );
  process.exit(1);
}

const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
const app = express();

// Behind a reverse proxy/load balancer req.ip would otherwise be the proxy,
// collapsing every client into one rate-limit bucket.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
}

const corsOrigin =
  !CORS_ORIGINS || CORS_ORIGINS === "*"
    ? NODE_ENV === "production"
      ? false // fail closed in production if not configured
      : true
    : CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean);

app.use(
  cors({
    origin: corsOrigin,
  })
);
app.use(express.json({ limit: "32kb" }));

/** E.164-ish normalization: digits only, require leading + */
function normalizePhone(raw) {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const withPlus = trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
  const digits = withPlus.replace(/[^\d+]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(digits)) return null;
  return digits;
}

const allowedPrefixes = ALLOWED_COUNTRY_PREFIXES
  ? ALLOWED_COUNTRY_PREFIXES.split(",").map((s) => s.trim()).filter(Boolean)
  : null;

function isAllowedCountry(phone) {
  if (!allowedPrefixes || allowedPrefixes.length === 0) return true;
  return allowedPrefixes.some((p) => phone.startsWith(p));
}

// Per-IP global limit (SMS-pumping defence)
const ipStartLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many verification requests from this network. Try again later." },
  keyGenerator: (req) => req.ip || "unknown",
});

// Per phone+IP (existing behaviour, tightened)
const startLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many verification attempts for this number. Try again later." },
  keyGenerator: (req) => `${req.ip}:${normalizePhone(req.body?.phone) || "unknown"}`,
});

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many code attempts. Try again later." },
  keyGenerator: (req) => `${req.ip}:${normalizePhone(req.body?.phone) || "unknown"}`,
});

function signSession(phone) {
  return jwt.sign({ sub: phone, phone, provider: "twilio_verify" }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    algorithm: "HS256",
  });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing authorization token." });
  try {
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    next();
  } catch {
    return res.status(401).json({ error: "Session expired or invalid. Please log in again." });
  }
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, provider: "twilio_verify", env: NODE_ENV });
});

/**
 * Start OTP — Twilio sends SMS (or channel you configured on the Verify Service).
 */
app.post("/auth/otp/start", ipStartLimiter, startLimiter, async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  if (!phone) {
    return res.status(400).json({
      error: "Enter a valid phone number with country code, e.g. +14155552671",
    });
  }

  if (!isAllowedCountry(phone)) {
    return res.status(400).json({
      error: "Phone numbers from this country are not supported.",
    });
  }

  try {
    const verification = await client.verify.v2
      .services(TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to: phone, channel: "sms" });

    return res.json({
      ok: true,
      status: verification.status,
      to: phone.replace(/(\d{2})\d+(\d{2})$/, "$1••••$2"),
      channel: "sms",
      // Client should enforce resend cooldown; Twilio also rate-limits.
      resendAfterSeconds: 45,
    });
  } catch (err) {
    console.error("[otp/start]", err?.message || err);
    const msg = err?.message || "Could not send verification code.";
    // Don't leak Twilio internal details to clients in production
    return res.status(502).json({
      error:
        NODE_ENV === "development"
          ? msg
          : "Could not send verification code. Check the number and try again.",
    });
  }
});

/**
 * Verify OTP — on success returns a JWT session token.
 */
app.post("/auth/otp/verify", verifyLimiter, async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const code = String(req.body?.code || "").trim();

  if (!phone) {
    return res.status(400).json({ error: "Invalid phone number." });
  }
  if (!/^\d{4,8}$/.test(code)) {
    return res.status(400).json({ error: "Enter the verification code from your SMS." });
  }

  try {
    const check = await client.verify.v2
      .services(TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: phone, code });

    if (check.status !== "approved") {
      return res.status(401).json({ error: "Invalid or expired code. Request a new one." });
    }

    const token = signSession(phone);
    return res.json({
      ok: true,
      token,
      phone,
      expiresIn: JWT_EXPIRES_IN,
    });
  } catch (err) {
    console.error("[otp/verify]", err?.message || err);
    // Twilio returns 404 when verification not found / expired
    const status = err?.status === 404 ? 401 : 502;
    return res.status(status).json({
      error:
        err?.status === 404
          ? "Code expired or not found. Request a new code."
          : NODE_ENV === "development"
            ? err?.message || "Verification failed."
            : "Verification failed. Please try again.",
    });
  }
});

app.post("/auth/session/refresh", authMiddleware, (req, res) => {
  const phone = req.user?.phone || req.user?.sub;
  if (!phone) return res.status(401).json({ error: "Invalid session." });
  const token = signSession(phone);
  res.json({ ok: true, token, phone, expiresIn: JWT_EXPIRES_IN });
});

app.get("/auth/me", authMiddleware, (req, res) => {
  res.json({ ok: true, phone: req.user?.phone || req.user?.sub, provider: "twilio_verify" });
});

app.use((err, _req, res, _next) => {
  console.error("[unhandled]", err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(Number(PORT), () => {
  console.log(`[auth-api] Twilio Verify listening on http://0.0.0.0:${PORT}`);
  console.log(`[auth-api] POST /auth/otp/start  POST /auth/otp/verify`);
  if (NODE_ENV === "production" && (!CORS_ORIGINS || CORS_ORIGINS === "*")) {
    console.warn(
      "[auth-api] WARNING: CORS_ORIGINS is open or unset in production. Set explicit origins."
    );
  }
});
