import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const APP_ID     = process.env["FACEBOOK_APP_ID"]     ?? "";
const APP_SECRET = process.env["FACEBOOK_APP_SECRET"] ?? "";
const API_BASE   = process.env["EXPO_PUBLIC_API_BASE_URL"] ?? "";

const CALLBACK_URI = `${API_BASE}/api/auth/facebook/callback`;

// ── Step 1: redirect browser to Facebook login ────────────────────────────────
router.get("/auth/facebook/start", (_req: Request, res: Response) => {
  if (!APP_ID) {
    res.status(500).send("FACEBOOK_APP_ID not configured");
    return;
  }
  const url = new URL("https://www.facebook.com/v20.0/dialog/oauth");
  url.searchParams.set("client_id",     APP_ID);
  url.searchParams.set("redirect_uri",  CALLBACK_URI);
  url.searchParams.set("scope",         "public_profile,email");
  url.searchParams.set("response_type", "code");
  res.redirect(url.toString());
});

// ── Step 2: Facebook redirects here with ?code=… ─────────────────────────────
router.get("/auth/facebook/callback", async (req: Request, res: Response) => {
  const code  = req.query["code"]  as string | undefined;
  const error = req.query["error"] as string | undefined;

  if (error || !code) {
    res.redirect(`mobile://oauth?error=${encodeURIComponent(error ?? "cancelled")}`);
    return;
  }

  try {
    // Exchange code → access token
    const tokenUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id",     APP_ID);
    tokenUrl.searchParams.set("client_secret", APP_SECRET);
    tokenUrl.searchParams.set("redirect_uri",  CALLBACK_URI);
    tokenUrl.searchParams.set("code",          code);

    const tokenRes  = await fetch(tokenUrl.toString());
    const tokenData = await tokenRes.json() as {
      access_token?: string;
      error?: { message: string };
    };

    if (!tokenData.access_token) {
      const msg = tokenData.error?.message ?? "Token exchange failed";
      req.log.warn({ tokenData }, "Facebook token exchange failed");
      res.redirect(`mobile://oauth?error=${encodeURIComponent(msg)}`);
      return;
    }

    // Fetch user profile
    const profileUrl = new URL("https://graph.facebook.com/me");
    profileUrl.searchParams.set("fields",       "id,name,email,picture.type(large)");
    profileUrl.searchParams.set("access_token", tokenData.access_token);

    const profileRes  = await fetch(profileUrl.toString());
    const profile = await profileRes.json() as {
      id?: string;
      name?: string;
      email?: string;
      picture?: { data?: { url?: string } };
      error?: { message: string };
    };

    if (profile.error || !profile.id) {
      const msg = profile.error?.message ?? "Profile fetch failed";
      req.log.warn({ profile }, "Facebook profile fetch failed");
      res.redirect(`mobile://oauth?error=${encodeURIComponent(msg)}`);
      return;
    }

    req.log.info({ fbId: profile.id, name: profile.name }, "Facebook login success");

    // Redirect back to the native app with profile data
    const params = new URLSearchParams({
      name:   profile.name  ?? "Facebook User",
      email:  profile.email ?? `fb_${profile.id}@playrank.app`,
      avatar: profile.picture?.data?.url ?? "",
    });
    res.redirect(`mobile://oauth?${params.toString()}`);
  } catch (err) {
    req.log.error({ err }, "Facebook auth error");
    res.redirect(`mobile://oauth?error=${encodeURIComponent("Server error")}`);
  }
});

// ── Legacy POST (kept for compatibility) ──────────────────────────────────────
router.post("/auth/facebook", async (req: Request, res: Response) => {
  res.status(410).json({ error: "Use GET /api/auth/facebook/start instead" });
});

export default router;
