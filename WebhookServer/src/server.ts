import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import type { PlaneWebhookPayload } from "./types";
import { Debouncer } from "./debouncer";
import { formatDiscordEmbed, sendDiscordEmbed } from "./discord";
import { parseWorkspaceMap, verifySignatureIfPresent } from "./utils";

dotenv.config();

const app = express();

// Capture raw body for signature verification
app.use(
  express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf?.toString() || "";
    },
  })
);

const PORT = Number(process.env.PORT || 8080);
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || "";
const PLANE_WEBHOOK_SECRET = process.env.PLANE_WEBHOOK_SECRET || undefined;
const PLANE_BASE_URL = process.env.PLANE_BASE_URL || "http://localhost:3000";
const WORKSPACE_ID_TO_SLUG = parseWorkspaceMap(process.env.WORKSPACE_ID_TO_SLUG);

if (!DISCORD_WEBHOOK_URL) {
  // eslint-disable-next-line no-console
  console.warn("DISCORD_WEBHOOK_URL is not set; server will still run but cannot deliver messages.");
}

// 2 minute debouncer per issue to avoid spam during autosave
const issueDebouncer = new Debouncer(2 * 60 * 1000);

app.get("/health", (_req, res) => res.status(200).json({ ok: true }));

app.post("/plane/webhook", async (req: any, res) => {
  const signature = req.get("X-Plane-Signature") || undefined;
  const isValid = verifySignatureIfPresent(PLANE_WEBHOOK_SECRET, req.rawBody || "", signature);
  if (!isValid) return res.status(403).json({ error: "Invalid signature" });

  const payload = req.body as PlaneWebhookPayload;

  // Acknowledge quickly to let Plane proceed
  res.status(200).json({ received: true });

  try {
    const workspaceSlug = WORKSPACE_ID_TO_SLUG[payload.workspace_id] ||
      (payload as any)?.data?.workspace_detail?.slug ||
      (payload as any)?.data?.workspace?.slug ||
      (payload as any)?.activity?.workspace_detail?.slug ||
      "";

    if (!workspaceSlug) {
      // send without links if slug unknown
      const embed = formatDiscordEmbed(payload, PLANE_BASE_URL, "");
      if (DISCORD_WEBHOOK_URL) await sendDiscordEmbed(DISCORD_WEBHOOK_URL, embed);
      return;
    }

    if (payload.event === "issue" && payload.action === "update") {
      // debounce by concrete issue id
      const issueId = typeof payload.data === "object" && payload.data ? String((payload.data as any).id || "") : "";
      const key = `issue:${issueId}`;
      issueDebouncer.schedule(key, async () => {
        const embed = formatDiscordEmbed(payload, PLANE_BASE_URL, workspaceSlug);
        if (DISCORD_WEBHOOK_URL) await sendDiscordEmbed(DISCORD_WEBHOOK_URL, embed);
      });
      return;
    }

    // immediate for all other events
    const embed = formatDiscordEmbed(payload, PLANE_BASE_URL, workspaceSlug);
    if (DISCORD_WEBHOOK_URL) await sendDiscordEmbed(DISCORD_WEBHOOK_URL, embed);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("Failed to process webhook:", e);
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Webhook server listening on http://localhost:${PORT}`);
});



