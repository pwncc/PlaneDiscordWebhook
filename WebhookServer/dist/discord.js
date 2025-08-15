import axios from "axios";
import { actorAvatar, actorName, colorForEvent, safeString, buildIssueUrl, buildIssueUrlSmart, buildProjectUrl, nowIso } from "./utils";
export async function sendDiscordEmbed(discordWebhookUrl, embed) {
    await axios.post(discordWebhookUrl, { embeds: [embed] });
}
export function formatDiscordEmbed(payload, planeBaseUrl, workspaceSlug) {
    const { event, action, data, activity } = payload;
    const actor = actorName(activity);
    const avatar = actorAvatar(activity);
    const title = `${capitalize(event)} ${capitalize(action)}`;
    let url;
    const fields = [];
    if (event === "issue" && data && typeof data === "object") {
        const projectIdentifier = String(data.project_detail?.identifier || data.project?.identifier || data.project_identifier || "");
        const sequenceId = String(data.sequence_id || "");
        const projectId = String(data.project || data.project_id || "");
        const issueId = String(data.id || "");
        url = buildIssueUrlSmart(planeBaseUrl, workspaceSlug, { projectIdentifier, sequenceId, projectId, issueId });
        fields.push({ name: "Issue", value: `[#${projectIdentifier}-${sequenceId}](${url})`, inline: true }, { name: "Title", value: String(data.name || ""), inline: true });
    }
    else if (event === "issue_comment" && data && typeof data === "object") {
        const issue = data.issue_detail || data.issue;
        const projectIdentifier = String(issue?.project_detail?.identifier || issue?.project_identifier || "");
        const sequenceId = String(issue?.sequence_id || "");
        const projectId = String(issue?.project || issue?.project_id || "");
        const issueId = String(issue?.id || "");
        url = buildIssueUrlSmart(planeBaseUrl, workspaceSlug, { projectIdentifier, sequenceId, projectId, issueId });
        fields.push({ name: "Comment on", value: `[#${projectIdentifier}-${sequenceId}](${url})`, inline: true });
    }
    else if (event === "project" && data && typeof data === "object") {
        const projectId = String(data.id || "");
        url = buildProjectUrl(planeBaseUrl, workspaceSlug, projectId);
        fields.push({ name: "Project", value: `[${data.name || projectId}](${url})`, inline: true });
    }
    else if ((event === "module" || event === "cycle") && data && typeof data === "object") {
        const projId = String(data.project || data.project_id || "");
        url = buildProjectUrl(planeBaseUrl, workspaceSlug, projId);
        fields.push({ name: capitalize(event), value: String(data.name || data.id), inline: true });
    }
    else if (event === "cycle_issue" || event === "module_issue") {
        const issue = data?.issue_detail || data?.issue;
        const projectIdentifier = String(issue?.project_detail?.identifier || issue?.project_identifier || "");
        const sequenceId = String(issue?.sequence_id || "");
        const projectId = String(issue?.project || issue?.project_id || "");
        const issueId = String(issue?.id || "");
        url = buildIssueUrlSmart(planeBaseUrl, workspaceSlug, { projectIdentifier, sequenceId, projectId, issueId });
        const container = event === "cycle_issue" ? data?.cycle : data?.module;
        fields.push({ name: "Issue", value: `[#${projectIdentifier}-${sequenceId}](${url})`, inline: true }, { name: event === "cycle_issue" ? "Cycle" : "Module", value: String(container?.name || container?.id || ""), inline: true });
    }
    else if (event === "intake_issue" && data && typeof data === "object") {
        const projectIdentifier = String(data.project_detail?.identifier || "");
        const sequenceId = String(data.sequence_id || "");
        url = buildIssueUrl(planeBaseUrl, workspaceSlug, projectIdentifier, sequenceId);
        fields.push({ name: "Intake Issue", value: `[#${projectIdentifier}-${sequenceId}](${url})`, inline: true }, { name: "Title", value: String(data.name || ""), inline: true });
    }
    else if (payload.action === "delete" && data && typeof data === "object" && "id" in data) {
        fields.push({ name: capitalize(event), value: `ID: ${data.id}`, inline: true });
    }
    // include changed field when update
    if (payload.action === "update" && activity?.field) {
        fields.push({ name: "Changed", value: `**${activity.field}**`, inline: true }, { name: "From", value: safeString(activity.old_value) || "—", inline: false }, { name: "To", value: safeString(activity.new_value) || "—", inline: false });
    }
    const description = actor ? `**${actor}** performed **${action}** on **${event}**.` : `**${capitalize(action)} ${event}**`;
    return {
        title,
        description,
        url,
        color: colorForEvent(event),
        timestamp: nowIso(),
        author: actor || avatar ? { name: actor, icon_url: avatar } : undefined,
        thumbnail: avatar ? { url: avatar } : undefined,
        fields: fields.length ? fields : undefined,
    };
}
function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}
