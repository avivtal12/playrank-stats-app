import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

router.post("/bg-remove", async (req: Request, res: Response) => {
  const { imageBase64 } = req.body as { imageBase64?: string };

  if (!imageBase64) {
    res.status(400).json({ error: "imageBase64 is required" });
    return;
  }

  const falKey = process.env["FAL_KEY"];
  if (!falKey) {
    res.status(500).json({ error: "FAL_KEY not configured" });
    return;
  }

  try {
    const response = await fetch("https://fal.run/fal-ai/bria/background/remove", {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: `data:image/jpeg;base64,${imageBase64}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      req.log.error({ status: response.status, body: errorText }, "fal.ai error");
      res.status(502).json({ error: "Background removal failed" });
      return;
    }

    const data = (await response.json()) as { image?: { url: string } };

    if (!data.image?.url) {
      res.status(502).json({ error: "No image in response" });
      return;
    }

    res.json({ imageUrl: data.image.url });
  } catch (err) {
    req.log.error({ err }, "bg-remove error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
