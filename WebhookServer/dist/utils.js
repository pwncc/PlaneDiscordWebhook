import crypto from "crypto";
export function verifySignatureIfPresent(secret, rawBody, receivedSignature) {
    if (!secret)
        return true;
    if (!receivedSignature)
        return false;
    const expected = crypto
        .createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(receivedSignature));
}
export function actorName(activity) {
    const actor = activity?.actor;
    if (!actor)
        return undefined;
    return actor.display_name || [actor.first_name, actor.last_name].filter(Boolean).join(" ") || actor.email || actor.id;
}
export function actorAvatar(activity) {
    const actor = activity?.actor;
    if (!actor)
        return undefined;
    return actor.avatar_url || (typeof actor.avatar === "string" ? actor.avatar : undefined) || undefined;
}
export function safeString(value) {
    if (value === null || value === undefined)
        return "";
    if (typeof value === "string")
        return value;
    try {
        return "```json\n" + JSON.stringify(value, null, 2).slice(0, 1500) + "\n```";
    }
    catch {
        return String(value);
    }
}
export function colorForEvent(event) {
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
export function buildIssueUrl(planeBase, workspaceSlug, projectIdentifier, sequenceId) {
    if (!workspaceSlug || !projectIdentifier || !sequenceId)
        return undefined;
    return `${planeBase.replace(/\/$/, "")}/${workspaceSlug}/browse/${projectIdentifier}-${sequenceId}`;
}
export function buildIssueUrlSmart(planeBase, workspaceSlug, options) {
    const pretty = buildIssueUrl(planeBase, workspaceSlug, options.projectIdentifier, options.sequenceId);
    if (pretty)
        return pretty;
    if (!workspaceSlug || !options.projectId || !options.issueId)
        return undefined;
    return `${planeBase.replace(/\/$/, "")}/${workspaceSlug}/projects/${options.projectId}/issues/${options.issueId}`;
}
export function buildProjectUrl(planeBase, workspaceSlug, projectId) {
    if (!workspaceSlug || !projectId)
        return undefined;
    return `${planeBase.replace(/\/$/, "")}/${workspaceSlug}/projects/${projectId}`;
}
export function nowIso() {
    return new Date().toISOString();
}
export function parseWorkspaceMap(json) {
    if (!json)
        return {};
    try {
        const obj = JSON.parse(json);
        if (obj && typeof obj === "object")
            return obj;
        return {};
    }
    catch {
        return {};
    }
}
