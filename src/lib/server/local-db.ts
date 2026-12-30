import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

type Row = Record<string, unknown>;

type LocalUser = {
  id: string;
  email: string;
  password: string;
  user_metadata: { display_name: string; avatar_url?: string };
  last_sign_in_at: string;
};

type Store = {
  users: LocalUser[];
  sessions: Record<string, string>;
  profiles: Row[];
  projects: Row[];
  /** Billing teams: a lead pays the plans of every member in one invoice. */
  teams: Row[];
  team_members: Row[];
  payments: Row[];
  /** Cost of each built-in AI call, summed against the plan's AI budget. */
  ai_usage: Row[];
  reports: Row[];
  suggestions: Row[];
};

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");

const LOCAL_USER_ID = "00000000-0000-4000-8000-000000000001";

function seedStore(): Store {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: LOCAL_USER_ID,
        email: "local@ravexzero.dev",
        password: "local-dev",
        user_metadata: { display_name: "Alex Rivera", avatar_url: "" },
        last_sign_in_at: now,
      },
    ],
    sessions: {},
    profiles: [
      {
        id: LOCAL_USER_ID,
        email: "local@ravexzero.dev",
        display_name: "Alex Rivera",
        avatar_url: "",
        plan: "Ultra",
        to_do_list: [
          {
            title: "Launch checklist",
            description: "Ship the next release",
            tasks: [{ title: "Review tickets", isCompleted: false }],
            tags: ["release"],
          },
        ],
        ai: [],
        ai_sessions: [],
        request: [],
        created_at: now,
      },
    ],
    teams: [],
    team_members: [],
    projects: [
      {
        project_id: 1,
        name: "Ravexzero App",
        status: "In progress",
        description: "Product workspace for the Ravexzero suite.",
        integrants: [
          {
            id: LOCAL_USER_ID,
            email: "local@ravexzero.dev",
            username: "Alex Rivera",
            type: "owner",
            avatar_url: "",
          },
        ],
        integrants_id: [LOCAL_USER_ID],
        tags: ["product", "ravexzero"],
        kanban_board: { todo: [], inprogress: [], done: [], verified: [] },
        tickets: [],
        calendar: [],
        is_private: false,
        flowchart: { nodes: [], edges: [] },
        github: null,
        slack: null,
        created_at: now,
      },
    ],
    payments: [
      {
        user_id: LOCAL_USER_ID,
        plan: "ultra",
        paid_at: now,
      },
    ],
    ai_usage: [],
    reports: [],
    suggestions: [],
  };
}

function readStore(): Store {
  try {
    const store = JSON.parse(readFileSync(STORE_PATH, "utf8")) as Store;
    store.reports ??= [];
    store.ai_usage ??= [];
    store.suggestions ??= [];
    let changed = false;
    // Stores written before projects had their own table kept them under "teams".
    if (!store.projects) {
      store.projects = (store.teams ?? []).map(({ team_id, ...row }) => ({ project_id: team_id, ...row }));
      store.teams = [];
      changed = true;
    }
    store.team_members ??= [];
    for (const profile of store.profiles) {
      if (!profile.created_at) {
        profile.created_at = new Date().toISOString();
        changed = true;
      }
      if (!profile.plan) {
        profile.plan = "Free";
        changed = true;
      }
    }
    if (changed) writeStore(store);
    return store;
  } catch {
    const seeded = seedStore();
    writeStore(seeded);
    return seeded;
  }
}

function writeStore(store: Store) {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function matches(row: Row, filters: Array<(row: Row) => boolean>) {
  return filters.every((filter) => filter(row));
}

function project(row: Row, columns: string | null) {
  if (!columns || columns.trim() === "*") return clone(row);
  const picked: Row = {};
  for (const column of columns.split(",").map((part) => part.trim()).filter(Boolean)) {
    picked[column] = row[column];
  }
  return picked;
}

class LocalQuery implements PromiseLike<{ data: unknown; error: { message: string } | null }> {
  private table: keyof Pick<Store, "profiles" | "projects" | "teams" | "team_members" | "payments" | "ai_usage" | "reports" | "suggestions">;
  private action: "select" | "insert" | "update" | "delete" = "select";
  private columns: string | null = "*";
  private filters: Array<(row: Row) => boolean> = [];
  private payload: Row | Row[] | null = null;
  private limitCount: number | null = null;
  private wantSingle: "single" | "maybe" | null = null;
  private returning = false;

  constructor(table: keyof Pick<Store, "profiles" | "projects" | "teams" | "team_members" | "payments" | "ai_usage" | "reports" | "suggestions">) {
    this.table = table;
  }

  select(columns = "*") {
    this.columns = columns;
    this.returning = true;
    return this;
  }

  insert(payload: Row | Row[]) {
    this.action = "insert";
    this.payload = payload;
    return this;
  }

  update(payload: Row) {
    this.action = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.action = "delete";
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push((row) => String(row[column]) === String(value));
    return this;
  }

  gte(column: string, value: unknown) {
    const bound = new Date(String(value)).getTime();
    this.filters.push((row) => new Date(String(row[column])).getTime() >= bound);
    return this;
  }

  in(column: string, values: unknown[]) {
    const wanted = values.map(String);
    this.filters.push((row) => wanted.includes(String(row[column])));
    return this;
  }

  ilike(column: string, pattern: string) {
    const needle = pattern.replaceAll("%", "").toLowerCase();
    this.filters.push((row) => String(row[column] ?? "").toLowerCase().includes(needle));
    return this;
  }

  contains(column: string, value: unknown[] | string) {
    // Callers pass a JSON string for jsonb columns, as Supabase expects.
    const list: unknown[] = typeof value === "string" ? JSON.parse(value) : value;
    this.filters.push((row) => {
      const current = row[column];
      if (!Array.isArray(current)) return false;
      return list.every((item) => current.map(String).includes(String(item)));
    });
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.wantSingle = "single";
    return this;
  }

  maybeSingle() {
    this.wantSingle = "maybe";
    return this;
  }

  then<TResult1 = { data: unknown; error: { message: string } | null }, TResult2 = never>(
    onfulfilled?: ((value: { data: unknown; error: { message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
  }

  private execute() {
    const store = readStore();
    const rows = store[this.table];

    if (this.action === "insert") {
      const incoming = (Array.isArray(this.payload) ? this.payload : [this.payload ?? {}]).map((row) => {
        const next = { ...row };
        if (this.table === "projects" && next.project_id == null) {
          const maxId = rows.reduce((max, item) => Math.max(max, Number(item.project_id) || 0), 0);
          next.project_id = maxId + 1;
        }
        // Defaults the billing tables get from Postgres.
        if (this.table === "teams" && next.id == null) next.id = randomUUID();
        if ((this.table === "teams" || this.table === "team_members" || this.table === "ai_usage") && next.created_at == null) {
          next.created_at = new Date().toISOString();
        }
        return next;
      });
      rows.push(...incoming);
      writeStore(store);
      const data = this.returning || this.wantSingle
        ? incoming.map((row) => project(row, this.columns))
        : null;
      return this.finish(data);
    }

    const selected = rows.filter((row) => matches(row, this.filters));

    if (this.action === "update") {
      for (const row of selected) Object.assign(row, this.payload ?? {});
      writeStore(store);
      const data = this.returning ? selected.map((row) => project(row, this.columns)) : null;
      return this.finish(data);
    }

    if (this.action === "delete") {
      store[this.table] = rows.filter((row) => !matches(row, this.filters));
      writeStore(store);
      return { data: null, error: null };
    }

    let dataRows = selected.map((row) => project(row, this.columns));
    if (this.limitCount != null) dataRows = dataRows.slice(0, this.limitCount);
    return this.finish(dataRows);
  }

  private finish(data: Row[] | null) {
    if (!this.wantSingle) return { data, error: null };
    const rows = data ?? [];
    if (rows.length === 0) {
      if (this.wantSingle === "maybe") return { data: null, error: null };
      return { data: null, error: { message: "Row not found" } };
    }
    return { data: rows[0], error: null };
  }
}

function publicUser(user: LocalUser) {
  return {
    id: user.id,
    email: user.email,
    user_metadata: user.user_metadata,
    last_sign_in_at: user.last_sign_in_at,
  };
}

export function createLocalClient() {
  return {
    auth: {
      async getUser(token: string) {
        const store = readStore();
        const userId = store.sessions[token];
        const user = store.users.find((item) => item.id === userId);
        if (!user) return { data: { user: null }, error: { message: "User not found" } };
        return { data: { user: publicUser(user) }, error: null };
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const store = readStore();
        const user = store.users.find((item) => item.email === email && item.password === password);
        if (!user) return { data: { session: null, user: null }, error: { message: "Invalid login credentials" } };
        const token = `local.${randomUUID()}`;
        store.sessions[token] = user.id;
        user.last_sign_in_at = new Date().toISOString();
        writeStore(store);
        return {
          data: { session: { access_token: token, refresh_token: token }, user: publicUser(user) },
          error: null,
        };
      },
      async refreshSession({ refresh_token }: { refresh_token: string }) {
        const store = readStore();
        const userId = store.sessions[refresh_token];
        const user = store.users.find((item) => item.id === userId);
        if (!user) return { data: { session: null, user: null }, error: { message: "Invalid refresh token" } };
        return {
          data: { session: { access_token: refresh_token, refresh_token }, user: publicUser(user) },
          error: null,
        };
      },
      async signUp({ email, password, options }: { email: string; password: string; options?: { data?: { display_name?: string } } }) {
        const store = readStore();
        if (store.users.some((item) => item.email === email)) {
          return { data: { user: null, session: null }, error: { message: "User already registered" } };
        }
        const user: LocalUser = {
          id: randomUUID(),
          email,
          password,
          user_metadata: { display_name: options?.data?.display_name ?? "User", avatar_url: "" },
          last_sign_in_at: new Date().toISOString(),
        };
        store.users.push(user);
        // The local store has no email confirmation: sign the user in.
        const token = `local.${randomUUID()}`;
        store.sessions[token] = user.id;
        writeStore(store);
        return {
          data: { user: publicUser(user), session: { access_token: token, refresh_token: token } },
          error: null,
        };
      },
      async signInWithOAuth() {
        return {
          data: { url: null },
          error: { message: "OAuth providers are not configured in the local store" },
        };
      },
      admin: {
        async deleteUser(id: string) {
          const store = readStore();
          store.users = store.users.filter((user) => user.id !== id);
          store.profiles = store.profiles.filter((profile) => profile.id !== id);
          writeStore(store);
          return { data: null, error: null };
        },
      },
    },
    from(table: string) {
      if (table !== "profiles" && table !== "projects" && table !== "teams" && table !== "team_members" && table !== "payments" && table !== "ai_usage" && table !== "reports" && table !== "suggestions") {
        throw new Error(`Unknown local table ${table}`);
      }
      return new LocalQuery(table);
    },
  };
}

export function localStoreEnabled() {
  const url = process.env.SUPABASE_URL ?? "";
  return process.env.RAVEXZERO_LOCAL_STORE === "1" || url.includes("example.supabase.co") || url === "dburl";
}
