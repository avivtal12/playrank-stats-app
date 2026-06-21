import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const JERSEY_PROMPTS: Record<string, string> = {
  "Real Madrid":           "white Real Madrid home football jersey with gold Adidas logo and Royal Madrid crest embroidered on chest",
  "Barcelona":             "FC Barcelona jersey with blue and dark garnet vertical stripes, Nike swoosh, and club crest badge",
  "Manchester City":       "sky blue Manchester City home football jersey with Puma logo and sponsor badge on chest",
  "Liverpool":             "red Liverpool FC home football jersey with Nike swoosh and Liver bird crest badge",
  "Bayern Munich":         "red Bayern Munich home football jersey with Adidas logo and red stripes on shoulders",
  "PSG":                   "dark navy blue Paris Saint-Germain home jersey with red and white collar details and PSG crest",
  "Arsenal":               "red Arsenal home football jersey with white sleeves and Adidas stripes, Gunners crest badge",
  "Juventus":              "Juventus football jersey with bold black and white vertical stripes and Adidas logo",
  "Inter Milan":           "Inter Milan football jersey with black and dark blue vertical stripes and crest badge",
  "Chelsea":               "royal blue Chelsea FC football jersey with Nike swoosh and lion crest badge",
  "Atletico Madrid":       "Atletico Madrid football jersey with red and white vertical stripes and club badge",
  "Tottenham":             "white Tottenham Hotspur home football jersey with Nike logo and rooster crest badge",
  "Maccabi Tel Aviv":      "yellow Maccabi Tel Aviv football jersey with green details and Star of David club crest",
  "Hapoel Tel Aviv":       "red Hapoel Tel Aviv football jersey with team crest badge",
  "Beitar Jerusalem":      "yellow and black Beitar Jerusalem football jersey with club crest badge",
  "Los Angeles Lakers":    "purple Los Angeles Lakers NBA basketball jersey with gold 'LAKERS' lettering and number",
  "Golden State Warriors": "golden yellow Golden State Warriors NBA basketball jersey with royal blue 'WARRIORS' text",
  "Chicago Bulls":         "red Chicago Bulls NBA basketball jersey with black and white 'BULLS' lettering",
  "Miami Heat":            "red Miami Heat NBA basketball jersey with black and gold 'HEAT' lettering",
  "Boston Celtics":        "green Boston Celtics NBA basketball jersey with white 'CELTICS' lettering and shamrock logo",
};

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

  const jerseyDesc = JERSEY_PROMPTS[teamName] ?? `${teamName} official team jersey`;
  const prompt =
    `The person is wearing a ${jerseyDesc}. ` +
    `Preserve the person's face, hair, skin tone, expression, and body pose exactly. ` +
    `Only change the upper-body clothing to this jersey. ` +
    `Realistic sports photography style, high quality.`;

  try {
    // ── Step 1: apply jersey via Flux image-to-image ────────────────────────
    req.log.info({ teamName }, "Applying jersey via flux");
    const jerseyRes = await fetch("https://fal.run/fal-ai/flux/dev/image-to-image", {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: `data:image/jpeg;base64,${imageBase64}`,
        prompt,
        strength: 0.72,
        num_inference_steps: 28,
        guidance_scale: 3.5,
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
