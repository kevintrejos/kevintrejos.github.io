import "server-only";
import { env } from "@/lib/utils";
import type { Todo } from "@hd/shared/types";

const ENDPOINT = "https://api.linear.app/graphql";

async function graphql<T>(query: string, variables: object = {}): Promise<T> {
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: env("LINEAR_API_KEY"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!r.ok) throw new Error(`Linear ${r.status}: ${await r.text()}`);
  const json = (await r.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors) throw new Error(`Linear: ${json.errors.map((e) => e.message).join("; ")}`);
  return json.data!;
}

type IssueNode = {
  id: string;
  identifier: string;
  title: string;
  url: string;
  dueDate: string | null;
  completedAt: string | null;
  project: { name: string } | null;
};

export async function listTodayAndOverdue(): Promise<Todo[]> {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const data = await graphql<{
    viewer: { assignedIssues: { nodes: IssueNode[] } };
  }>(
    `query Today($before: TimelessDate!) {
       viewer {
         assignedIssues(
           filter: {
             completedAt: { null: true },
             or: [
               { dueDate: { lte: $before } },
               { dueDate: { null: true } }
             ]
           },
           first: 50
         ) {
           nodes { id identifier title url dueDate completedAt project { name } }
         }
       }
     }`,
    { before: tomorrow },
  );

  return data.viewer.assignedIssues.nodes
    .filter((n) => !n.completedAt)
    .map<Todo>((n) => ({
      id: `linear:${n.id}`,
      source: "linear",
      title: `${n.identifier} ${n.title}`,
      due: n.dueDate ? `${n.dueDate}T23:59:59Z` : null,
      completed: false,
      url: n.url,
      project: n.project?.name ?? null,
    }));
}

export async function createTodo(title: string, due?: string): Promise<Todo> {
  const teamId = env("LINEAR_TEAM_ID");
  const data = await graphql<{
    issueCreate: { issue: IssueNode; success: boolean };
  }>(
    `mutation Create($input: IssueCreateInput!) {
       issueCreate(input: $input) {
         success
         issue { id identifier title url dueDate completedAt project { name } }
       }
     }`,
    {
      input: {
        teamId,
        title,
        dueDate: due ? due.slice(0, 10) : undefined,
      },
    },
  );
  const n = data.issueCreate.issue;
  return {
    id: `linear:${n.id}`,
    source: "linear",
    title: `${n.identifier} ${n.title}`,
    due: n.dueDate ? `${n.dueDate}T23:59:59Z` : null,
    completed: false,
    url: n.url,
    project: n.project?.name ?? null,
  };
}
