import "server-only";
import { env } from "@/lib/utils";
import type { Todo } from "@hd/shared/types";

const API = "https://app.asana.com/api/1.0";

function headers() {
  return {
    Authorization: `Bearer ${env("ASANA_PAT")}`,
    "Content-Type": "application/json",
  };
}

type AsanaTask = {
  gid: string;
  name: string;
  due_on: string | null;
  due_at: string | null;
  completed: boolean;
  permalink_url: string;
  projects?: Array<{ name: string }>;
};

export async function listTodayAndOverdue(): Promise<Todo[]> {
  const userId = env("ASANA_USER_GID");
  const workspaceId = env("ASANA_WORKSPACE_GID");
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const url = new URL(`${API}/tasks`);
  url.searchParams.set("assignee", userId);
  url.searchParams.set("workspace", workspaceId);
  url.searchParams.set("completed_since", "now");
  url.searchParams.set("due_on.before", tomorrow);
  url.searchParams.set("limit", "50");
  url.searchParams.set(
    "opt_fields",
    "name,due_on,due_at,completed,permalink_url,projects.name",
  );

  const r = await fetch(url, { headers: headers() });
  if (!r.ok) throw new Error(`Asana ${r.status}: ${await r.text()}`);
  const { data } = (await r.json()) as { data: AsanaTask[] };

  return data
    .filter((t) => !t.completed)
    .map<Todo>((t) => ({
      id: `asana:${t.gid}`,
      source: "asana",
      title: t.name,
      due: t.due_at ?? (t.due_on ? `${t.due_on}T23:59:59Z` : null),
      completed: t.completed,
      url: t.permalink_url,
      project: t.projects?.[0]?.name ?? null,
    }));
}

export async function createTodo(title: string, due?: string): Promise<Todo> {
  const r = await fetch(`${API}/tasks`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      data: {
        name: title,
        assignee: env("ASANA_USER_GID"),
        workspace: env("ASANA_WORKSPACE_GID"),
        due_at: due,
      },
    }),
  });
  if (!r.ok) throw new Error(`Asana ${r.status}: ${await r.text()}`);
  const { data } = (await r.json()) as { data: AsanaTask };
  return {
    id: `asana:${data.gid}`,
    source: "asana",
    title: data.name,
    due: data.due_at ?? (data.due_on ? `${data.due_on}T23:59:59Z` : null),
    completed: false,
    url: data.permalink_url,
    project: null,
  };
}
