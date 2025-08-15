export type PlaneEventType =
  | "project"
  | "issue"
  | "cycle"
  | "module"
  | "issue_comment"
  | "cycle_issue"
  | "module_issue"
  | "intake_issue";

export type PlaneAction = "create" | "update" | "delete";

export interface PlaneUserLite {
  id: string;
  first_name?: string;
  last_name?: string;
  display_name?: string;
  email?: string;
  avatar?: string | null;
  avatar_url?: string | null;
}

export interface PlaneActivity {
  field: string | null;
  new_value: unknown;
  old_value: unknown;
  actor: PlaneUserLite | null;
  old_identifier?: string | null;
  new_identifier?: string | null;
}

export interface PlaneWebhookPayload<TData = any> {
  event: PlaneEventType;
  action: PlaneAction;
  webhook_id: string;
  workspace_id: string;
  data: TData | { id: string } | null; // delete contains only id
  activity?: PlaneActivity | null;
}

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  timestamp?: string;
  footer?: { text?: string; icon_url?: string };
  thumbnail?: { url: string };
  image?: { url: string };
  author?: { name?: string; url?: string; icon_url?: string };
  fields?: DiscordEmbedField[];
}



