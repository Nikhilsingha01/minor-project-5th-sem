"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import type { ChatMessageItem, ChatRecord } from "@/types/database";

interface MentorChatViewProps {
  initialChats: ChatRecord[];
  targetCareerTitle: string | null;
}

const STARTER_PROMPTS = [
  "What should I focus on first this week given my skill gaps?",
  "How can I build a standout fresher portfolio project?",
  "How do I explain a career switch or non-CS degree in interviews?",
];

export function MentorChatView({
  initialChats,
  targetCareerTitle,
}: MentorChatViewProps) {
  const [chats, setChats] = useState<ChatRecord[]>(initialChats);
  const [activeChatId, setActiveChatId] = useState<string | null>(
    initialChats[0]?.id ?? null
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>(
    initialChats[0]?.messages ?? []
  );
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function selectChat(chat: ChatRecord) {
    if (streaming) return;
    setActiveChatId(chat.id);
    setMessages(chat.messages ?? []);
    setError(null);
  }

  async function handleNewChat() {
    if (streaming) return;
    setError(null);
    const res = await fetch("/api/mentor/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New Mentor Session" }),
    });
    const data = await res.json();
    if (res.ok && data.chat) {
      const created = data.chat as ChatRecord;
      setChats((prev) => [created, ...prev]);
      setActiveChatId(created.id);
      setMessages([]);
    }
  }

  async function handleDeleteChat(id: string) {
    if (streaming) return;
    await fetch(`/api/mentor/sessions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const remaining = chats.filter((c) => c.id !== id);
    setChats(remaining);
    if (activeChatId === id) {
      setActiveChatId(remaining[0]?.id ?? null);
      setMessages(remaining[0]?.messages ?? []);
    }
  }

  async function sendMessage(textToSend?: string) {
    const content = (textToSend ?? input).trim();
    if (!content || streaming) return;

    setError(null);
    setLastFailedMessage(null);
    if (!textToSend) setInput("");

    const userMsg: ChatMessageItem = {
      id: `local-user-${Date.now()}`,
      role: "user",
      text: content,
      created_at: new Date().toISOString(),
    };
    const modelMsgId = `local-model-${Date.now()}`;
    const placeholderModelMsg: ChatMessageItem = {
      id: modelMsgId,
      role: "model",
      text: "",
      created_at: new Date().toISOString(),
    };

    const prevMessages = messages;
    setMessages([...prevMessages, userMsg, placeholderModelMsg]);
    setStreaming(true);

    try {
      const res = await fetch("/api/mentor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: activeChatId, message: content }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || "Mentor chat failed. Please retry.");
        setLastFailedMessage(content);
        setMessages(prevMessages);
        return;
      }

      const returnedChatId = res.headers.get("X-Chat-Id") || activeChatId;
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages((curr) =>
            curr.map((m) =>
              m.id === modelMsgId ? { ...m, text: accumulated } : m
            )
          );
        }
      }

      if (returnedChatId) {
        setActiveChatId(returnedChatId);
        // Refresh session list cleanly so titles & saved timestamps sync
        const listRes = await fetch("/api/mentor/sessions");
        const listData = await listRes.json();
        if (listRes.ok && Array.isArray(listData.chats)) {
          setChats(listData.chats);
        }
      }
    } catch {
      setError("Connection error streaming mentor response. Please retry.");
      setLastFailedMessage(content);
      setMessages(prevMessages);
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sessions Sidebar */}
      <div className="lg:col-span-4">
        <div className="card-surface p-4">
          <button
            type="button"
            onClick={handleNewChat}
            disabled={streaming}
            className="btn-primary w-full text-sm"
          >
            <Plus className="h-4 w-4" />
            New Conversation
          </button>

          <div className="mt-4 space-y-2">
            {chats.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-[#6F675C]">
                No saved conversations yet. Start by asking a question.
              </p>
            ) : (
              chats.map((chat) => {
                const active = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                      active
                        ? "border-[#B5603C] bg-[#F6EAE3]/70"
                        : "border-[#EADFCB] bg-[#FAF6EE] hover:bg-[#F3ECDF]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectChat(chat)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-semibold text-[#2E2A25]">
                        {chat.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#6F675C]">
                        {new Date(chat.updated_at).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteChat(chat.id)}
                      aria-label={`Delete ${chat.title}`}
                      className="rounded-lg p-1 text-[#6F675C] hover:bg-[#FFFDF8] hover:text-[#B5603C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="lg:col-span-8">
        <div className="card-surface flex h-[620px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EADFCB] bg-[#FAF6EE] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#B5603C]" />
              <span className="font-serif text-base font-semibold text-[#2E2A25]">
                Career Mentor
              </span>
            </div>
            <span className="rounded-full border border-[#EADFCB] bg-[#FFFDF8] px-3 py-0.5 text-[11px] font-medium text-[#6F675C]">
              Context: {targetCareerTitle || "General Student Profile"}
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-serif text-xl font-semibold text-[#2E2A25]">
                  Ask your context-aware mentor anything
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-xs text-[#6F675C]">
                  Your mentor already sees your education, skills, chosen career, and
                  roadmap tasks — and never invents external links.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-3.5 py-2 text-xs font-medium text-[#2E2A25] hover:bg-[#F3ECDF]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#B5603C] text-[#FFFDF8]"
                        : "border border-[#EADFCB] bg-[#FAF6EE] text-[#2E2A25]"
                    }`}
                  >
                    {msg.text || (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#6F675C]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Thinking...
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div
              role="alert"
              className="mx-5 mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-3.5 py-2.5 text-xs text-[#7A351A]"
            >
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </span>
              {lastFailedMessage && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedMessage)}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2.5 border-t border-[#EADFCB] bg-[#FFFDF8] p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
              placeholder="Ask about projects, skills, interviews, or your roadmap..."
              className="input-field flex-1"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="btn-primary shrink-0 px-4 text-sm"
            >
              {streaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
