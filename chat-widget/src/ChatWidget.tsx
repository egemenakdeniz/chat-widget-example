import React, { useEffect, useRef, useState } from "react";
import * as Ably from "ably";

type Message = {
  id: string;
  projectId: string;
  channelId: string;
  clientId: string;
  sender: "user" | "bot";
  text: string;
  createdAt: string;
};

const ChatWidget: React.FC = () => {
  const params = new URLSearchParams(window.location.search);

  const projectId = params.get("projectId") ?? "demo-project";
  const channelId = params.get("channelId") ?? "homepage";
  const clientId = params.get("clientId") ?? "demo-client";
  const apiBase = params.get("apiBase") ?? "http://localhost:3001";
  const welcome =
    params.get("welcome") ??
    "Merhaba! Ably + Chat-Core entegrasyon widget'ına hoş geldin.";

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  const ablyClientRef = useRef<Ably.Realtime | null>(null);
  const ablyChannelRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll son mesaja
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 1) History (Chat-Core → şimdilik "a a a") çek
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(
          `${apiBase}/v1/projects/${projectId}/channels/${channelId}/messages?clientId=${clientId}&limit=20`
        );
        const data = await res.json();
        const items: Message[] = data.items || [];
        setMessages([
          ...items,
          {
            id: "welcome",
            projectId,
            channelId,
            clientId: "bot",
            sender: "bot",
            text: welcome,
            createdAt: new Date().toISOString()
          }
        ]);
      } catch (e) {
        console.error("History fetch hatası:", e);
        setMessages([
          {
            id: "welcome",
            projectId,
            channelId,
            clientId: "bot",
            sender: "bot",
            text: welcome,
            createdAt: new Date().toISOString()
          }
        ]);
      }
    };

    fetchHistory();
  }, [apiBase, projectId, channelId, clientId, welcome]);

  // 2) Ably realtime bağlan (.env'den key okur)
  useEffect(() => {
    const ablyKey = import.meta.env.VITE_ABLY_API_KEY as string | undefined;

    if (!ablyKey) {
      console.error("❌ VITE_ABLY_API_KEY .env dosyasında tanımlı değil!");
      return;
    }

    const client = new Ably.Realtime({
      key: ablyKey,
      clientId
    });

    ablyClientRef.current = client;

    const channelName = `proj.${projectId}.chan.${channelId}`;
    const channel = client.channels.get(channelName);
    ablyChannelRef.current = channel;

    client.connection.on((stateChange) => {
      if (stateChange.current === "connected") {
        setIsConnected(true);
      }
      if (
        stateChange.current === "failed" ||
        stateChange.current === "closed" ||
        stateChange.current === "suspended"
      ) {
        console.warn("Ably connection state:", stateChange);
        setIsConnected(false);
      }
    });

    channel.subscribe("message", (msg) => {
      const data = msg.data as any;
      if (!data || !data.text) return;

      const normalized: Message = {
        id: data.id || msg.id || `${Date.now()}-${Math.random()}`,
        projectId: data.projectId || projectId,
        channelId: data.channelId || channelId,
        clientId: data.clientId || "unknown",
        sender: data.sender === "user" ? "user" : "bot",
        text: data.text,
        createdAt: data.createdAt
          ? data.createdAt
          : msg.timestamp
          ? new Date(msg.timestamp).toISOString()
          : new Date().toISOString()
      };

      setMessages((prev) => {
        if (prev.some((m) => m.id === normalized.id)) return prev;
        return [...prev, normalized];
      });
    });

    return () => {
      try {
        channel.unsubscribe();
      } catch {}
      try {
        client.close();
      } catch {}
    };
  }, [projectId, channelId, clientId]);

  // 3) Mesaj gönder (Chat-Core Ably'den dinleyecek)
  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    setInput("");

    const channel = ablyChannelRef.current;
    if (!channel) {
      setMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          projectId,
          channelId,
          clientId,
          sender: "user",
          text,
          createdAt: new Date().toISOString()
        },
        {
          id: `local-bot-${Date.now()}`,
          projectId,
          channelId,
          clientId: "bot",
          sender: "bot",
          text: "Şu anda Ably bağlantısı yok gibi görünüyor 😢.",
          createdAt: new Date().toISOString()
        }
      ]);
      return;
    }

    channel.publish("message", {
      projectId,
      channelId,
      clientId,
      sender: "user",
      text,
      createdAt: new Date().toISOString()
    });
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-widget">
      <div className="chat-header">
        <div className="chat-header-title">Ably Chat Widget</div>
        <div className="chat-status">
          {isConnected ? "🟢 Bağlı" : "🔴 Bağlı değil"}
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((m) => (
          <div key={m.id} className={`message-row ${m.sender}`}>
            <div className={`message-bubble ${m.sender}`}>{m.text}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-bar">
        <input
          className="chat-input"
          placeholder="Mesaj yaz..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="chat-send-button" onClick={sendMessage}>
          Gönder
        </button>
      </div>
    </div>
  );
};

export default ChatWidget;
