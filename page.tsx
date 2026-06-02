"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { usePathname } from "next/navigation";

export default function RoomPage() {
  const pathname = usePathname(); // 获取当前路径
  const roomId = pathname.split("/").pop() || ""; // 取最后一段作为房间号

  const [socket, setSocket] = useState<any>(null);
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const s = io("http://localhost:3001"); // 改为公网服务器IP/域名后，手机无需翻墙
    setSocket(s);

    s.emit("join-room", roomId);

    s.on("receive-message", (message: string) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      s.disconnect();
    };
  }, [roomId]);

  const sendMessage = () => {
    if (input.trim() === "" || !socket) return;
    socket.emit("send-message", { roomId, message: input });
    setMessages((prev) => [...prev, input]);
    setInput("");
  };

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      <div className="bg-zinc-900 p-4 border-b border-zinc-800">
        房间号：{roomId}
      </div>

      <div className="flex-1 p-4 overflow-auto">
        {messages.map((msg, i) => (
          <div key={i} className="mb-2">
            <span className="bg-zinc-800 p-2 rounded-lg inline-block">{msg}</span>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-zinc-800 flex gap-2">
        <input
          className="flex-1 bg-zinc-900 p-3 rounded-lg outline-none"
          placeholder="输入消息..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button onClick={sendMessage} className="bg-blue-600 px-6 rounded-lg">
          发送
        </button>
      </div>
    </main>
  );
}