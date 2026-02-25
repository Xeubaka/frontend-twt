'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { getMessagesAction, sendMessageAction, markReadAction } from '@/actions/messages';
import MessageBubble from './message-bubble';
import MessageInput from './message-input';
import type { DirectMessage } from '@/types';

interface Props {
  currentUserId: string;
  recipientId: string;
  initialConversationId: string | null;
  sharePostId?: string;
}

export default function ChatWindow({
  currentUserId,
  recipientId,
  initialConversationId,
  sharePostId,
}: Props) {
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(initialConversationId);
  const [pendingPostId, setPendingPostId] = useState<string | undefined>(sharePostId);
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);

  async function loadMessages(convId: string) {
    const msgs = await getMessagesAction(convId);
    setMessages(msgs);
    await markReadAction(convId);
  }

  // Initial load + 5s polling
  useEffect(() => {
    if (!conversationId) return;

    loadMessages(conversationId).then(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    });

    const interval = setInterval(() => {
      loadMessages(conversationId);
    }, 5000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  // Scroll to bottom when message count increases
  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      prevCountRef.current = messages.length;
    }
  }, [messages.length]);

  async function handleSend(content?: string, postId?: string) {
    startTransition(async () => {
      const result = await sendMessageAction(recipientId, content, postId);
      if ('error' in result) return;

      const newMsg = result.message;

      if (!conversationId) {
        // First ever message — backend created the conversation; grab its id
        const convId = newMsg.conversation_id;
        setConversationId(convId);
        const msgs = await getMessagesAction(convId);
        setMessages(msgs);
        await markReadAction(convId);
      } else {
        // Optimistically append, then sync
        setMessages((prev) => [...prev, newMsg]);
      }

      setPendingPostId(undefined);
    });
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Messages list */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 text-sm">
            <p>Nenhuma mensagem ainda.</p>
            <p className="mt-1 text-xs">Diga olá!</p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isSent={msg.sender_id === currentUserId}
          />
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <MessageInput
        onSend={handleSend}
        isPending={isPending}
        pendingPostId={pendingPostId}
        onClearPost={() => setPendingPostId(undefined)}
      />
    </div>
  );
}
