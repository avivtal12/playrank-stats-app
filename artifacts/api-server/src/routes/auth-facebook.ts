import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

router.post("/auth/facebook", async (req: Request, res: Response) => {
  const { code, redirectUri } = req.body as { code?: string; redirectUri?: string };

  if (!code || !redirectUri) {
    res.status(400).json({ error: "code and redirectUri are required" });
    return;
  }

  const appId     = process.env["FACEBOOK_APP_ID"];
  const appSecret = process.env["FACEBOOK_APP_SECRET"];

  if (!appId || !appSecret) {
    req.log.error("FACEBOOK_APP_ID or FACEBOOK_APP_SECRET not configured");
    res.status(500).json({ error: "Facebook credentials not configured on server" });
    return;
  }

  try {
    // ── Step 1: Exchange auth code for access token ───────────────────────
    const tokenUrl =
      `https://graph.facebook.com/v20.0/oauth/access_token` +
      `?client_id=${encodeURIComponent(appId)}` +
      `&client_secret=${encodeURIComponent(appSecret)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&code=${encodeURIComponent(code)}`;

    const tokenRes  = await fetch(tokenUrl);
    const tokenData = await tokenRes.json() as {
      access_token?: string;
      error?: { message: string };
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      req.log.warn({ tokenData }, "Facebook token exchange failed");
      res.status(400).json({ error: tokenData.error?.message ?? "Token exchange failed" });
      return;
    }

    // ── Step 2: Fetch user profile from Graph API ─────────────────────────
    const profileUrl =
      `https://graph.facebook.com/me` +
      `?fields=id,name,email,picture.type(large)` +
      `&access_token=${tokenData.access_token}`;

    const profileRes  = await fetch(profileUrl);
    const profile     = await profileRes.json() as {
      id?: string;
      name?: string;
      email?: string;
      picture?: { data?: { url?: string } };
      error?: { message: string };
    };

    if (!profileRes.ok || profile.error) {
      req.log.warn({ profile }, "Facebook profile fetch failed");
      res.status(400).json({ error: profile.error?.message ?? "Profile fetch failed" });
      return;
    }

    req.log.info({ fbId: profile.id, name: profile.name }, "Facebook login success");

    res.json({
      name:   profile.name ?? "Facebook User",
      email:  profile.email ?? `fb_${profile.id}@playrank.app`,
      avatar: profile.picture?.data?.url ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Facebook auth error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
