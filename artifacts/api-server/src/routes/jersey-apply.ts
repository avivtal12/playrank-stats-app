import { Router } from "express";
import type { Request, Response } from "express";
import Jimp from "jimp";

const router = Router();

const JERSEY_PROMPTS: Record<string, string> = {
  // Premier League
  "Arsenal":               "red Arsenal home football jersey with white sleeves, Adidas three stripes, and gold Gunners cannon crest badge on chest",
  "Aston Villa":           "claret and blue Aston Villa home football jersey with lion crest badge, Cazoo sponsor text on chest",
  "Bournemouth":           "red Bournemouth AFC home football jersey with black trim and AFC Bournemouth cherry crest badge",
  "Brentford":             "red and white vertical striped Brentford FC football jersey with bee crest badge on chest",
  "Brighton & Hove Albion":"blue and white striped Brighton & Hove Albion home football jersey with seagull crest badge",
  "Burnley":               "claret Burnley FC home football jersey with blue trim and Burnley crest badge on chest",
  "Chelsea":               "royal blue Chelsea FC home football jersey with Nike swoosh and gold lion crest badge",
  "Crystal Palace":        "red and blue vertical striped Crystal Palace home football jersey with eagle crest badge",
  "Everton":               "royal blue Everton FC home football jersey with Everton crest toffee badge on chest",
  "Fulham":                "white Fulham FC home football jersey with black trim and FFC shield badge on chest",
  "Liverpool":             "red Liverpool FC home football jersey with Nike swoosh and Liver bird crest badge on chest",
  "Manchester City":       "sky blue Manchester City home football jersey with Puma logo and City crest badge on chest",
  "Manchester United":     "red Manchester United home football jersey with Adidas three stripes on shoulders and red devil crest badge",
  "Newcastle United":      "black and white vertical striped Newcastle United home football jersey with magpie crest badge",
  "Nottingham Forest":     "red Nottingham Forest home football jersey with white collar and Nottingham Forest crest badge",
  "Sunderland":            "red and white striped Sunderland AFC home football jersey with black shorts and Sunderland crest badge",
  "Tottenham Hotspur":     "white Tottenham Hotspur home football jersey with Nike swoosh and cockerel rooster crest badge",
  "West Ham United":       "claret and blue West Ham United home football jersey with crossed hammers crest badge",
  "Wolverhampton":         "gold and black Wolverhampton Wanderers home football jersey with Wolves head crest badge",
  "Leeds United":          "white Leeds United home football jersey with LUFC badge and yellow rose detail",
  // LaLiga
  "Real Madrid":           "white Real Madrid home football jersey with Adidas logo and Royal Madrid crest badge",
  "Barcelona":             "blue and dark garnet vertical striped FC Barcelona home jersey with Nike swoosh and club crest",
  "Atlético Madrid":       "red and white vertical striped Atlético Madrid home football jersey with club badge",
  "Sevilla":               "white Sevilla FC home football jersey with red trim and Sevilla crest badge",
  "Valencia":              "white Valencia CF home football jersey with bat crest badge on chest",
  "Villarreal":            "yellow Villarreal CF home football jersey with submarine crest badge on chest",
  "Real Sociedad":         "blue and white striped Real Sociedad home football jersey with club crest badge",
  "Athletic Bilbao":       "red and white vertical striped Athletic Club home football jersey with Bizkaia crest badge",
  "Real Betis":            "green and white vertical striped Real Betis home football jersey with club crest badge",
  "Girona":                "red and white vertical striped Girona FC home football jersey with club crest badge",
  // Bundesliga
  "Bayern München":        "red Bayern Munich home football jersey with Adidas logo and FC Bayern crest badge",
  "Borussia Dortmund":     "yellow Borussia Dortmund home football jersey with black BVB crest badge",
  "Bayer Leverkusen":      "black Bayer Leverkusen home football jersey with red details and Leverkusen crest",
  "RB Leipzig":            "white RB Leipzig home football jersey with red diagonal stripe and Bulls crest badge",
  "VfB Stuttgart":         "white VfB Stuttgart home football jersey with red chest stripe and Benz crest badge",
  // Serie A
  "Juventus":              "Juventus home football jersey with bold black and white vertical stripes and Adidas logo",
  "Inter":                 "Inter Milan home jersey with black and dark blue vertical stripes and Inter crest badge",
  "AC Milan":              "red and black vertical striped AC Milan home football jersey with rossoneri crest badge",
  "Napoli":                "light blue Napoli SSC home football jersey with white details and Napoli crest badge",
  "AS Roma":               "dark red AS Roma home football jersey with gold trim and wolf crest badge",
  // Ligat Ha'al
  "Maccabi Tel Aviv":      "yellow Maccabi Tel Aviv home football jersey with green trim and Maccabi Star of David crest",
  "Maccabi Haifa":         "green Maccabi Haifa home football jersey with white trim and Maccabi Haifa crest badge",
  "Hapoel Beer Sheva":     "red Hapoel Beer Sheva home football jersey with white trim and club crest badge",
  "Beitar Jerusalem":      "yellow and black Beitar Jerusalem home football jersey with club crest badge",
  "Hapoel Haifa":          "red Hapoel Haifa home football jersey with white trim and club crest badge",
};

async function padImageToShowBody(base64Data: string): Promise<string> {
  try {
    const buffer = Buffer.from(base64Data, "base64");
    const image = await Jimp.read(buffer);

    const origW = image.bitmap.width;
    const origH = image.bitmap.height;

    // Scale the person down to 72% so there's room to see the torso/jersey
    const scaledW = Math.round(origW * 0.72);
    const scaledH = Math.round(origH * 0.72);
    image.resize({ w: scaledW, h: scaledH });

    // Create a white canvas that is 10% wider and 35% taller than the original
    const canvasW = origW;
    const canvasH = Math.round(origH * 1.35);
    const canvas = new Jimp({ width: canvasW, height: canvasH, color: 0xFFFFFFFF });

    // Centre the scaled person horizontally, push slightly toward top
    const offsetX = Math.round((canvasW - scaledW) / 2);
    const offsetY = Math.round(canvasH * 0.05);
    canvas.composite(image, offsetX, offsetY);

    const outBuffer = await canvas.getBuffer("image/jpeg");
    return outBuffer.toString("base64");
  } catch {
    return base64Data;
  }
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

  const jerseyDesc = JERSEY_PROMPTS[teamName] ?? `${teamName} official football team jersey`;
  const prompt =
    `Half-body portrait photo showing from head to waist. ` +
    `The person is wearing a ${jerseyDesc}. ` +
    `The full jersey and chest badge are clearly visible in frame. ` +
    `Preserve the person's face, hair, skin tone, expression, and body pose exactly. ` +
    `Only change the upper-body clothing to this jersey. ` +
    `Realistic sports photography style, high quality, sharp details.`;

  try {
    // ── Step 0: pad image so body/torso is visible ──────────────────────────
    req.log.info({ teamName }, "Padding image for body visibility");
    const paddedBase64 = await padImageToShowBody(imageBase64);

    // ── Step 1: apply jersey via Flux image-to-image ────────────────────────
    req.log.info({ teamName }, "Applying jersey via flux");
    const jerseyRes = await fetch("https://fal.run/fal-ai/flux/dev/image-to-image", {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: `data:image/jpeg;base64,${paddedBase64}`,
        prompt,
        strength: 0.65,
        num_inference_steps: 30,
        guidance_scale: 4.0,
        num_images: 1,
      }),
    });

    if (!jerseyRes.ok) {
      const txt = await jerseyRes.text();
      req.log.error({ status: jerseyRes.status, body: txt }, "flux jersey error");
      res.status(502).json({ error: "Jersey application failed" });
      return;
    }

    const jerseyData = (await jerseyRes.json()) as {
      images?: Array<{ url: string }>;
    };
    const jerseyUrl = jerseyData.images?.[0]?.url;

    if (!jerseyUrl) {
      res.status(502).json({ error: "No image returned by flux" });
      return;
    }

    // ── Step 2: remove background from the jersey result ───────────────────
    req.log.info("Removing background from jersey image");
    const bgRes = await fetch("https://fal.run/fal-ai/bria/background/remove", {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image_url: jerseyUrl }),
    });

    if (!bgRes.ok) {
      req.log.warn("bg-remove failed on jersey image, returning jersey without bg removal");
      res.json({ imageUrl: jerseyUrl });
      return;
    }

    const bgData = (await bgRes.json()) as { image?: { url: string } };
    res.json({ imageUrl: bgData.image?.url ?? jerseyUrl });
  } catch (err) {
    req.log.error({ err }, "jersey-apply error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
