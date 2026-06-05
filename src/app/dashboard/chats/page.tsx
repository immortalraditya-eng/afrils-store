"use client";

import { useState, useRef, useEffect } from "react";
import useSWR from "swr";
import { MessageSquare, User, Send, CheckCheck, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function AdminChatsPage() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Poll chat list
  const { data: chats = [] } = useSWR("/api/admin/chats", fetcher, { refreshInterval: 3000 });

  // Poll active chat details
  const { data: activeChat, mutate: mutateActiveChat } = useSWR(
    selectedSessionId ? `/api/admin/chats/${selectedSessionId}` : null,
    fetcher,
    { refreshInterval: 2000 }
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeChat?.messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedSessionId) return;

    const msg = replyMessage;
    setReplyMessage("");

    // Optimistic
    if (activeChat) {
      mutateActiveChat(
        { ...activeChat, messages: [...activeChat.messages, { id: Date.now(), sender: "admin", content: msg }] },
        false
      );
    }

    await fetch(`/api/admin/chats/${selectedSessionId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: msg })
    });

    mutateActiveChat();
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-[#0f0f0f] border-t border-white/5">
      {/* Sidebar / Chat List */}
      <div className="w-80 bg-[#1a1a1a] border-r border-white/5 flex flex-col">
        <div className="p-6 border-b border-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            Live Chat
          </h2>
          <p className="text-gray-400 text-sm mt-1">Kelola pesan dari pelanggan</p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Belum ada obrolan aktif.
            </div>
          ) : (
            chats.map((chat: any) => {
              const unreadCount = chat._count?.messages || 0;
              const lastMessage = chat.messages?.[0];
              const isSelected = selectedSessionId === chat.id;

              return (
                <button
                  key={chat.id}
                  onClick={() => setSelectedSessionId(chat.id)}
                  className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${isSelected ? 'bg-white/10 border-l-4 border-l-indigo-500' : ''}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-semibold text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      {chat.user.name}
                    </div>
                    {lastMessage && (
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(lastMessage.createdAt), { addSuffix: true, locale: id })}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <p className={`text-sm line-clamp-1 flex-1 ${unreadCount > 0 ? 'text-white font-medium' : 'text-gray-400'}`}>
                      {lastMessage ? (lastMessage.sender === "admin" ? `Anda: ${lastMessage.content}` : lastMessage.content) : "Memulai obrolan..."}
                    </p>
                    {unreadCount > 0 && (
                      <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full ml-2">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-[#050505]">
        {selectedSessionId ? (
          activeChat ? (
            <>
              {/* Header */}
              <div className="p-6 border-b border-white/5 bg-[#1a1a1a] flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400">
                  {activeChat.user.imageUrl ? (
                    <img src={activeChat.user.imageUrl} alt={activeChat.user.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{activeChat.user.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-green-400 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Sedang aktif
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {activeChat.messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500">
                    <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
                    <p>Sesi chat dibuat. Tunggu pesan dari pelanggan.</p>
                  </div>
                ) : (
                  activeChat.messages.map((msg: any) => {
                    const isAdmin = msg.sender === "admin";
                    return (
                      <div key={msg.id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-md px-5 py-3 rounded-2xl ${isAdmin ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-[#1a1a1a] border border-white/10 text-gray-200 rounded-bl-sm'}`}>
                          {msg.content}
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {new Date(msg.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          {isAdmin && (
                            <span className="ml-1 text-indigo-400">
                              <CheckCheck className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Area */}
              <div className="p-4 bg-[#1a1a1a] border-t border-white/5">
                <form onSubmit={handleSendReply} className="flex gap-4">
                  <input
                    type="text"
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Tulis balasan Anda..."
                    className="flex-1 bg-black/50 border border-white/10 rounded-xl px-5 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!replyMessage.trim()}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    Kirim
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-500">
            <MessageSquare className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg">Pilih obrolan untuk mulai membalas</p>
          </div>
        )}
      </div>
    </div>
  );
}
