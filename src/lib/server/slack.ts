import { WebClient } from "@slack/web-api";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".data");
const SLACK_PATH = path.join(DATA_DIR, "slack-mock.json");

export type SlackMessage = {
  channel: string;
  text: string;
  sent_at: string;
  mode: "live" | "mock";
};

export function slackMode() {
  return process.env.SLACK_BOT_TOKEN ? "live" as const : "mock" as const;
}

export function listSlackChannels() {
  return ["#ravexzero", "#product", "#support"];
}

function readMockMessages(): SlackMessage[] {
  try {
    return JSON.parse(readFileSync(SLACK_PATH, "utf8")) as SlackMessage[];
  } catch {
    return [];
  }
}

export function readSlackMessages(channel?: string) {
  const messages = readMockMessages();
  return channel ? messages.filter((message) => message.channel === channel) : messages;
}

export async function sendSlackMessage(channel: string, text: string): Promise<SlackMessage> {
  const token = process.env.SLACK_BOT_TOKEN;
  const message: SlackMessage = {
    channel,
    text,
    sent_at: new Date().toISOString(),
    mode: token ? "live" : "mock",
  };

  if (token) {
    const client = new WebClient(token);
    await client.chat.postMessage({ channel, text });
  }

  mkdirSync(DATA_DIR, { recursive: true });
  const messages = readMockMessages();
  messages.unshift(message);
  writeFileSync(SLACK_PATH, JSON.stringify(messages.slice(0, 50), null, 2));
  return message;
}
