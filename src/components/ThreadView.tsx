"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ConcertThread, ThreadMessage, UserProfile } from "@/lib/database.types";
import { formatDate } from "@/lib/metrics";
import { displayAuthor, threadLocation, threadTitle } from "@/lib/threads";
import { toast } from "@/lib/toast";

type MessageWithProfile = ThreadMessage & {
  profile?: UserProfile | null;
  email?: string | null;
};

export function ThreadView({
  thread,
  initialMessages,
  profilesByUser,
  currentUserId,
}: {
  thread: ConcertThread;
  initialMessages: ThreadMessage[];
  profilesByUser: Record<string, UserProfile | null>;
  currentUserId: string;
}) {
  const [messages, setMessages] = useState<MessageWithProfile[]>(
    initialMessages.map((m) => ({
      ...m,
      profile: profilesByUser[m.user_id] ?? null,
    })),
  );
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`thread-${thread.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "thread_messages",
          filter: `thread_id=eq.${thread.id}`,
        },
        async (payload) => {
          const row = payload.new as ThreadMessage;
          let profile = profilesByUser[row.user_id] ?? null;
          if (!profile) {
            const { data } = await supabase
              .from("user_profiles")
              .select("*")
              .eq("user_id", row.user_id)
              .maybeSingle();
            profile = (data as UserProfile) ?? null;
          }
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [...prev, { ...row, profile }];
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [thread.id, profilesByUser]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = body.trim();
    if (!text || text.length > 500) {
      toast.error("Message must be 1–500 characters.");
      return;
    }
    setSending(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("thread_messages")
      .insert({
        thread_id: thread.id,
        user_id: currentUserId,
        body: text,
      })
      .select("*")
      .single();

    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setBody("");
    setCooldown(true);
    setTimeout(() => setCooldown(false), 2000);
    const msg = data as ThreadMessage;
    if (!messages.some((m) => m.id === msg.id)) {
      setMessages((prev) => [
        ...prev,
        { ...msg, profile: profilesByUser[currentUserId] ?? null },
      ]);
    }
  }

  return (
    <div className="page-enter flex min-h-[60vh] flex-col gap-4">
      <Link href="/community" className="btn btn-ghost btn-sm w-fit gap-1">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to Community
      </Link>

      <header className="app-card shadow-sm">
        <div className="card-body">
          <h2 className="text-xl font-bold">{threadTitle(thread)}</h2>
          <p className="text-sm text-base-content/70">
            {threadLocation(thread)} · {formatDate(thread.concert_date)}
          </p>
        </div>
      </header>

      <div className="app-card flex flex-1 flex-col shadow-sm">
        <div className="card-body flex max-h-[50vh] min-h-[16rem] flex-col gap-3 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-base-content/60">
              No messages yet. Say hello!
            </p>
          ) : (
            messages.map((m) => {
              const isMine = m.user_id === currentUserId;
              return (
                <div
                  key={m.id}
                  className={`chat ${isMine ? "chat-end" : "chat-start"}`}
                >
                  <div className="chat-header text-xs opacity-60">
                    {displayAuthor(m.profile?.display_name, null)}
                  </div>
                  <div
                    className={`chat-bubble ${isMine ? "chat-bubble-primary" : "chat-bubble-base-300"}`}
                  >
                    {m.body}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>
        <form
          onSubmit={sendMessage}
          className="border-t border-base-300 p-4 flex gap-2"
        >
          <textarea
            className="textarea textarea-bordered textarea-primary min-h-[2.5rem] flex-1"
            rows={2}
            maxLength={500}
            placeholder="Write a message…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={sending || cooldown}
          />
          <button
            type="submit"
            className="btn btn-primary shrink-0"
            disabled={sending || cooldown || !body.trim()}
          >
            {sending ? "…" : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}
