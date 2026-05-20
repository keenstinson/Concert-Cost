"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import type { ThreadMessage } from "@/lib/database.types";

const MAX_LENGTH = 500;

export type MessageWithAuthor = ThreadMessage & {
  authorName: string;
};

export function EventMessageBoard({
  threadId,
  initialMessages,
  currentUserId,
}: {
  threadId: string;
  initialMessages: MessageWithAuthor[];
  currentUserId: string;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) {
      toast.error("Write a message first.");
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      toast.error(`Messages must be ${MAX_LENGTH} characters or less.`);
      return;
    }

    setPosting(true);
    const supabase = createClient();

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("display_name")
      .eq("user_id", currentUserId)
      .maybeSingle();

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    const email = authUser?.email ?? "fan";
    const authorName =
      profile?.display_name?.trim() || email.split("@")[0] || "Fan";

    const { data, error } = await supabase
      .from("thread_messages")
      .insert({
        thread_id: threadId,
        user_id: currentUserId,
        body: trimmed,
      })
      .select("*")
      .single();

    setPosting(false);

    if (error || !data) {
      toast.error(error?.message ?? "Could not post message.");
      return;
    }

    setMessages((prev) => [
      { ...(data as ThreadMessage), authorName },
      ...prev,
    ]);
    setBody("");
    toast.success("Message posted.");
  }

  async function deleteMessage(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from("thread_messages")
      .delete()
      .eq("id", id)
      .eq("user_id", currentUserId);

    if (error) {
      toast.error(error.message);
      return;
    }

    setMessages((prev) => prev.filter((m) => m.id !== id));
    toast.success("Message deleted.");
  }

  return (
    <section className="app-card shadow-sm">
      <div className="card-body gap-4">
        <h2 className="text-lg font-semibold">Message board</h2>

        {messages.length === 0 ? (
          <p className="text-sm text-base-content/70">
            No messages yet. Start the conversation.
          </p>
        ) : (
          <ul className="max-h-96 space-y-3 overflow-y-auto">
            {messages.map((msg) => (
              <li
                key={msg.id}
                className="rounded-lg border border-base-300/50 bg-base-200/40 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{msg.authorName}</p>
                    <p className="mt-1 text-sm whitespace-pre-wrap">{msg.body}</p>
                    <p className="mt-1 text-xs text-base-content/50">
                      {new Date(msg.created_at).toLocaleString()}
                    </p>
                  </div>
                  {msg.user_id === currentUserId && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => deleteMessage(msg.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="space-y-2 border-t border-base-300/50 pt-4">
          <textarea
            className="textarea textarea-bordered textarea-primary w-full"
            rows={3}
            maxLength={MAX_LENGTH}
            placeholder="Share tips, setlist notes, or meetup ideas…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={posting}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-base-content/50">
              {body.length}/{MAX_LENGTH}
            </span>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={posting}
            >
              {posting ? "Posting…" : "Post message"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
