import { Router } from "express";
import type { Request, Response } from "express";
import { Jimp } from "jimp";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const JERSEYS_DIR = path.join(__dirname, "..", "assets", "jerseys");

const TEAM_JERSEY_FILE: Record<string, string> = {
  "Arsenal":               "arsenal.png",
  "Aston Villa":           "aston_villa.png",
  "Bournemouth":           "bournemouth.png",
  "Brentford":             "brentford.png",
  "Brighton & Hove Albion":"brighton.png",
  "Burnley":               "burnley.png",
  "Chelsea":               "chelsea.png",
  "Crystal Palace":        "crystal_palace.png",
  "Manchester United":     "man_united.png",
  "Newcastle United":      "newcastle.png",
  "Nottingham Forest":     "nottingham_forest.png",
  "Sunderland":            "sunderland.png",
  "Tottenham Hotspur":     "tottenham.png",
  "West Ham United":       "west_ham.png",
  "Wolverhampton":         "wolves.png",
  "Leeds United":          "leeds.png",
};

async function composeProfilePhoto(
  transparentPersonUrl: string,
  jerseyFilePath: string
): Promise<string> {
  const CANVAS_W = 600;
  const CANVAS_H = 750;

  // Fetch transparent person PNG
  const personRes  = await fetch(transparentPersonUrl);
  const personBuf  = Buffer.from(await personRes.arrayBuffer());
  const person     = await Jimp.read(personBuf);

  // Load jersey image
  const jerseyBuf  = fs.readFileSync(jerseyFilePath);
  const jersey     = await Jimp.read(jerseyBuf);

  // ── Scale jersey to fill canvas width, placed in lower 65% ─────────────
  const jerseyTargetW = CANVAS_W;
  const jerseyScale   = jerseyTargetW / jersey.bitmap.width;
  const jerseyTargetH = Math.round(jersey.bitmap.height * jerseyScale);
  jersey.resize({ w: jerseyTargetW, h: jerseyTargetH });
  const jerseyY = CANVAS_H - jerseyTargetH + Math.round(jerseyTargetH * 0.05);

  // ── Scale person to 85% of canvas height, centred horizontally ─────────
  const personTargetH = Math.round(CANVAS_H * 0.85);
  const personScale   = personTargetH / person.bitmap.height;
  const personTargetW = Math.round(person.bitmap.width * personScale);
  person.resize({ w: personTargetW, h: personTargetH });
  const personX = Math.round((CANVAS_W - personTargetW) / 2);
  const personY = Math.round(CANVAS_H * 0.06);

  // ── Build canvas (transparent background) ──────────────────────────────
  const canvas = new Jimp({ width: CANVAS_W, height: CANVAS_H, color: 0x00000000 });
  canvas.composite(jersey, 0, jerseyY);
  canvas.composite(person, personX, personY);

  const outBuf = await canvas.getBuffer("image/png");
  return `data:image/png;base64,${outBuf.toString("base64")}`;
}

router.post("/jersey-apply", async (req: Request, res: Response) => {
  const { imageBase64, teamName } = req.body as {
    imageBase64?: string;
    teamName?: string;
  };

  if (!imageBase64 || !teamName) {
    res.status(400).json({ error: "imageBase64 and teamName are required" });
    return;
  }

  const falKey = process.env["FAL_KEY"];
  if (!falKey) {
    res.status(500).json({ error: "FAL_KEY not configured" });
    return;
  }

  try {
    // ── Step 1: Remove background from the user's photo ─────────────────
    req.log.info({ teamName }, "Removing background from user photo");
    const bgRes = await fetch("https://fal.run/fal-ai/bria/background/remove", {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: `data:image/jpeg;base64,${imageBase64}`,
      }),
    });

    if (!bgRes.ok) {
      const txt = await bgRes.text();
      req.log.warn({ status: bgRes.status, body: txt }, "bg-remove failed — returning original photo");
      res.json({
        imageUrl: `data:image/jpeg;base64,${imageBase64}`,
        warning: "background_removal_unavailable",
      });
      return;
    }

    const bgData = (await bgRes.json()) as { image?: { url: string } };
    const transparentUrl = bgData.image?.url;
    if (!transparentUrl) {
      req.log.warn("No transparent URL returned — returning original photo");
      res.json({
        imageUrl: `data:image/jpeg;base64,${imageBase64}`,
        warning: "background_removal_unavailable",
      });
      return;
    }

    // ── Step 2: Composite with jersey if we have one ─────────────────────
    const jerseyFile = TEAM_JERSEY_FILE[teamName];
    if (jerseyFile) {
      const jerseyPath = path.join(JERSEYS_DIR, jerseyFile);
      if (fs.existsSync(jerseyPath)) {
        req.log.info({ teamName, jerseyFile }, "Compositing jersey");
        const compositeDataUrl = await composeProfilePhoto(transparentUrl, jerseyPath);
        res.json({ imageUrl: compositeDataUrl });
        return;
      }
    }

    // Fallback: return just the transparent photo with no jersey
    req.log.info({ teamName }, "No jersey file found, returning transparent photo");
    res.json({ imageUrl: transparentUrl });
  } catch (err) {
    req.log.error({ err }, "jersey-apply error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
