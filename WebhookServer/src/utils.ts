import crypto from "crypto";
import type { PlaneWebhookPayload, PlaneActivity } from "./types";

export function verifySignatureIfPresent(
  secret: string | undefined,
  rawBody: string,
  receivedSignature: string | undefined
): boolean {
  if (!secret) return true;
  if (!receivedSignature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(receivedSignature));
}

export function actorName(activity?: PlaneActivity | null): string | undefined {
  const actor = activity?.actor;
  if (!actor) return undefined;
  return actor.display_name || [actor.first_name, actor.last_name].filter(Boolean).join(" ") || actor.email || actor.id;
}

export function actorAvatar(activity?: PlaneActivity | null): string | undefined {
  const actor = activity?.actor;
  if (!actor) return undefined;
  return actor.avatar_url || (typeof actor.avatar === "string" ? actor.avatar : undefined) || undefined;
}

export function safeString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  try {
    return "```json\n" + JSON.stringify(value, null, 2).slice(0, 1500) + "\n```";
  } catch {
    return String(value);
  }
}

export function colorForEvent(event: string): number {
  switch (event) {
    case "issue":
      return 0x7289da; // blurple-ish
    case "issue_comment":
      return 0x2ecc71; // green
    case "project":
      return 0xf1c40f; // yellow
    case "module":
    case "module_issue":
      return 0xe67e22; // orange
    case "cycle":
    case "cycle_issue":
      return 0x9b59b6; // purple
    case "intake_issue":
      return 0x1abc9c; // teal
    default:
      return 0x95a5a6; // gray
  }
}

export function buildIssueUrl(
  planeBase: string,
  workspaceSlug: string,
  projectIdentifier?: string,
  sequenceId?: string
): string | undefined {
  if (!workspaceSlug || !projectIdentifier || !sequenceId) return undefined;
  return `${planeBase.replace(/\/$/, "")}/${workspaceSlug}/browse/${projectIdentifier}-${sequenceId}`;
}

export function buildIssueUrlSmart(
  planeBase: string,
  workspaceSlug: string,
  options: { projectIdentifier?: string; sequenceId?: string; projectId?: string; issueId?: string }
): string | undefined {
  const pretty = buildIssueUrl(planeBase, workspaceSlug, options.projectIdentifier, options.sequenceId);
  if (pretty) return pretty;
  if (!workspaceSlug || !options.projectId || !options.issueId) return undefined;
  return `${planeBase.replace(/\/$/, "")}/${workspaceSlug}/projects/${options.projectId}/issues/${options.issueId}`;
}

export function buildProjectUrl(
  planeBase: string,
  workspaceSlug: string,
  projectId?: string
): string | undefined {
  if (!workspaceSlug || !projectId) return undefined;
  return `${planeBase.replace(/\/$/, "")}/${workspaceSlug}/projects/${projectId}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export type WorkspaceMap = Record<string, string>;

export function parseWorkspaceMap(json: string | undefined): WorkspaceMap {
  if (!json) return {};
  try {
    const obj = JSON.parse(json);
    if (obj && typeof obj === "object") return obj as WorkspaceMap;
    return {};
  } catch {
    return {};
  }
}


