import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import supabase from "@/lib/server/db";
import { decryptSecret, encryptSecret } from "./secrets";

export type StoredMcpSession = {
  accessToken: string;
  refreshToken: string;
};

type DiskRecord = {
  access: string;
  refresh: string;
};

const memory = new Map<string, StoredMcpSession>();

function diskPath() {
  return path.join(process.cwd(), ".data", "mcp-sessions.json");
}

function readDisk(): Record<string, DiskRecord> {
  try {
    return JSON.parse(readFileSync(diskPath(), "utf8")) as Record<string, DiskRecord>;
  } catch {
    return {};
  }
}

function writeDisk(records: Record<string, DiskRecord>) {
  try {
    mkdirSync(path.dirname(diskPath()), { recursive: true });
    writeFileSync(diskPath(), JSON.stringify(records));
  } catch {
    // Local persistence is best-effort; production uses the database when available.
  }
}

function decodeRecord(record: DiskRecord | null | undefined): StoredMcpSession | null {
  if (!record?.access || !record.refresh) return null;
  const accessToken = decryptSecret(record.access);
  const refreshToken = decryptSecret(record.refresh);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}

export async function loadMcpSession(id: string): Promise<StoredMcpSession | null> {
  const cached = memory.get(id);
  if (cached) return cached;

  const fromDisk = decodeRecord(readDisk()[id]);
  if (fromDisk) {
    memory.set(id, fromDisk);
    return fromDisk;
  }

  const { data, error } = await supabase
    .from("mcp_sessions")
    .select("access_token, refresh_token")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  const decoded = decodeRecord({
    access: String(data.access_token ?? ""),
    refresh: String(data.refresh_token ?? ""),
  });
  if (decoded) memory.set(id, decoded);
  return decoded;
}

export async function saveMcpSession(id: string, session: StoredMcpSession) {
  memory.set(id, session);

  const record = {
    access: encryptSecret(session.accessToken),
    refresh: encryptSecret(session.refreshToken),
  };

  const disk = readDisk();
  disk[id] = record;
  writeDisk(disk);

  await supabase.from("mcp_sessions").upsert({
    id,
    access_token: record.access,
    refresh_token: record.refresh,
    updated_at: new Date().toISOString(),
  });
}

export async function resolveLiveSession(input: {
  id: string;
  accessToken: string;
  refreshToken?: string | null;
}) {
  const stored = await loadMcpSession(input.id);
  const accessToken = stored?.accessToken ?? input.accessToken;
  const refreshToken = stored?.refreshToken ?? input.refreshToken ?? null;

  const current = await supabase.auth.getUser(accessToken);
  if (!current.error && current.data.user) {
    return { user: current.data.user, sessionToken: accessToken, refreshToken };
  }

  if (!refreshToken) return null;

  const refreshed = await supabase.auth.refreshSession({ refresh_token: refreshToken });
  const nextAccess = refreshed.data.session?.access_token;
  const nextRefresh = refreshed.data.session?.refresh_token ?? refreshToken;
  const user = refreshed.data.user ?? refreshed.data.session?.user;
  if (refreshed.error || !nextAccess || !user) return null;

  await saveMcpSession(input.id, {
    accessToken: nextAccess,
    refreshToken: nextRefresh,
  });

  return { user, sessionToken: nextAccess, refreshToken: nextRefresh };
}
