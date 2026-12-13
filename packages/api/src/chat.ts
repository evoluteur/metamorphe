/*!
 * @metamorphe/api :: chat.ts
 * Chat w/ Claude in the UI: POST /chat { messages }
 *
 * The UI sends the conversation (messages in the format of the Claude API)
 * and gets it back w/ the answer of Claude. Claude uses the same tools as
 * the MCP server (core/tools.ts), as the logged-in user: same role, same
 * records. Writes are only proposed until the user agrees (confirm: true).
 * The UI also sends the page the user is looking at, and Claude can show
 * things in the UI or open forms there (chat-ui.ts).
 * Nothing is stored: the conversation lives in the UI.
 * The Claude API key stays on the server (env ANTHROPIC_API_KEY).
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import Anthropic from "@anthropic-ai/sdk";
import mm from "@metamorphe/core/model-manager";
import { runTool, toolsForClaude, type Ctx } from "@metamorphe/core/tools";
import { isCoreError } from "@metamorphe/core/errors";
import config from "../config.ts";
import {
  describeContext,
  isUiTool,
  runUiTool,
  uiPath,
  uiTools,
} from "./chat-ui.ts";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import { canSeeModel } from "@metamorphe/core/model-access";
import { viewerOf } from "@metamorphe/core/visibility";
import { log } from "@metamorphe/core/logger";

// - messages in the format of the Claude API
export type ChatMessage = Anthropic.MessageParam;

// - a tool result bigger than this is cut (Claude gets the start of it)
const maxResultLength = 40000;

// #region ----- Claude client -----------------------------------------

interface ChatClient {
  messages: {
    create: (
      params: Anthropic.MessageCreateParamsNonStreaming,
    ) => Promise<Anthropic.Message>;
  };
}

let client: ChatClient | null = null;

// - the client of the Claude API (null w/o key); tests set a fake one
export const chatClient = (): ChatClient | null => {
  if (!client && process.env.ANTHROPIC_API_KEY) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
};
export const setChatClient = (c: ChatClient | null) => {
  client = c;
};
// #endregion

// #region ----- Prompt and checks -------------------------------------

export function systemPrompt(req: Request, context?: unknown): string {
  const apps = Object.values(mm.models)
    .filter(
      (m) =>
        !m.dataSource && m.active !== false && canSeeModel(viewerOf(req), m.id),
    )
    .map((m) => `${m.id} (${m.label || m.title})`)
    .join(", ");
  const who = req.user
    ? `${req.user.name || req.user.email} (role: ${req.role})`
    : `a visitor (role: ${req.role})`;
  const page = describeContext(context);
  return `You are the assistant of Metamorphe, a personal information manager: apps (objects) w/ records, like to-dos, contacts, restaurants or wines.
The user is ${who}. Today is ${new Date().toISOString().slice(0, 10)}.
${currentPage(page)}
Objects: ${apps}.

Use the tools to answer from the user's data: models_list and model_describe to know the objects and fields, records_list to find records (filters, search, tag), chart and stats for numbers. Never make up data.

Writes (create, update, delete, comments, tags, favorites, models) are proposed first: call the tool w/o confirm, then describe the change in a short sentence and ask the user. The app shows Confirm and Cancel buttons. Only call again w/ confirm: true after the user agreed. When the user answers one proposal (it ends w/ [ref:{tool id}]), do only that one, w/ the same input: the other proposals stay open (do not propose them again, and do not ask about them).

The app is beside this chat. The user moves around in it between messages: the current page is the one above (and in the note at the end of the last message), not the pages of earlier messages, not even a page you opened.
- ui_show shows a list (filters, search, sort), charts, stats or a record in the app. Use it when the user asks to see something, or when it helps. It also opens the mass update page of a list (view massupdate, w/ the same filters and search; admins), when the user wants to change many records themselves, and the Graph page of the Dashboards section (view graph: one field of an object as bars, pie or table, w/ filters and search), when the user asks for a graph of one field. Set its chartType (bars, pie, table) when the user asks for one, ex: "show it as bars": call ui_show again w/ the same object, field, filters and search.
- To create or change ONE record, use ui_form: it opens the form filled in, and the user reviews and saves it. Do not call record_create or record_update for it. Use the proposed writes for several records, deletes, comments, tags, favorites and models.

Answer in short Markdown (paragraphs, lists, **bold**, tables w/o HTML). Link records as [title](${uiPath}/{object}/browse/{id}) and lists as [label](${uiPath}/{object}/list).`;
}

// - the page the user is on now (it changes between messages)
const currentPage = (page: string | null) =>
  page
    ? `NOW the user is looking at ${page} "This", "here" or "these" mean it.`
    : "NOW the user is not on the page of an object (or record).";

// - the conversation for Claude: the page of the user is noted at the end of
// - their last message (Claude weighs it more than the system prompt). Only
// - sent to Claude: the conversation answered to the UI is not changed.
export function withCurrentPage(
  conversation: ChatMessage[],
  lastUserIdx: number,
  page: string | null,
): ChatMessage[] {
  const m = conversation[lastUserIdx];
  if (!m || m.role !== "user" || typeof m.content !== "string") {
    return conversation;
  }
  const copy = [...conversation];
  copy[lastUserIdx] = {
    ...m,
    content: `${m.content}\n\n[Note from the app: ${currentPage(page)}]`,
  };
  return copy;
}

// - checks the conversation sent by the UI: an error message, or null
export function checkMessages(messages: unknown): string | null {
  if (!Array.isArray(messages) || !messages.length) {
    return "No messages.";
  }
  if (messages.length > config.chat.maxMessages) {
    return `The conversation is too long (${config.chat.maxMessages} messages max): start a new one.`;
  }
  const ok = messages.every(
    (m) =>
      m &&
      (m.role === "user" || m.role === "assistant") &&
      (typeof m.content === "string" || Array.isArray(m.content)),
  );
  if (!ok) {
    return "Invalid messages.";
  }
  const last = messages[messages.length - 1];
  if (last.role !== "user") {
    return "The last message must be from the user.";
  }
  return null;
}

// - the result of a tool, for Claude
async function toolResult(
  ctx: Ctx,
  block: Anthropic.ToolUseBlock,
): Promise<Anthropic.ToolResultBlockParam> {
  try {
    const input = block.input as Record<string, unknown>;
    const data = isUiTool(block.name)
      ? await runUiTool(ctx, block.name, input)
      : await runTool(ctx, block.name, input);
    let text = JSON.stringify(data ?? null);
    if (text.length > maxResultLength) {
      text =
        text.slice(0, maxResultLength) +
        " …(cut: too long, use filters or pages)";
    }
    return { type: "tool_result", tool_use_id: block.id, content: text };
  } catch (err) {
    if (!isCoreError(err)) logger.logError(err);
    const error = isCoreError(err)
      ? {
          error: err.message,
          ...(err.invalids ? { invalids: err.invalids } : {}),
        }
      : { error: "Database error: " + (err as Error)?.message };
    return {
      type: "tool_result",
      tool_use_id: block.id,
      content: JSON.stringify(error),
      is_error: true,
    };
  }
}
// #endregion

// #region ----- End-point ----------------------------------------------

export async function chat(req: Request, res: Response) {
  logger.logReq("CHAT", { params: req.params });
  const c = chatClient();
  if (!c) {
    return badRequest(
      res,
      "The chat is not set up: set ANTHROPIC_API_KEY on the server.",
      503,
    );
  }
  const messages = req.body?.messages as ChatMessage[];
  const error = checkMessages(messages);
  if (error) {
    return badRequest(res, error, 400);
  }
  const ctx: Ctx = {
    user: req.user ? { id: req.user.id } : null,
    role: req.role ?? null,
  };
  const conversation = [...messages];
  const tools = [...(toolsForClaude() as Anthropic.Tool[]), ...uiTools];
  const system = systemPrompt(req, req.body?.context);
  // - the page of the user (logged, to check what the chat knows)
  const page = describeContext(req.body?.context);
  log.info({ page: page || "none" }, "chat page");
  const lastUserIdx = messages.length - 1;
  try {
    for (let turn = 0; turn < config.chat.maxTurns; turn++) {
      const answer = await c.messages.create({
        model: config.chat.model,
        max_tokens: config.chat.maxTokens,
        system,
        tools,
        messages: withCurrentPage(conversation, lastUserIdx, page),
      });
      conversation.push({ role: "assistant", content: answer.content });
      if (answer.stop_reason !== "tool_use") {
        break;
      }
      const uses = answer.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
      );
      const results: Anthropic.ToolResultBlockParam[] = [];
      for (const u of uses) {
        results.push(await toolResult(ctx, u));
      }
      conversation.push({ role: "user", content: results });
    }
    return res.json({ messages: conversation });
  } catch (err) {
    logger.logError(err);
    const status = (err as { status?: number })?.status;
    return badRequest(
      res,
      "Claude could not answer: " + ((err as Error)?.message || String(err)),
      status === 429 ? 429 : 502,
    );
  }
}
// #endregion

export default {
  chat,
  checkMessages,
  systemPrompt,
  setChatClient,
  withCurrentPage,
};
