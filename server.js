// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// Socket.IO 服务器
const io = new Server(server, {
  cors: {
    origin: "*", // 允许所有来源访问
    methods: ["GET", "POST"]
  }
});

// 测试接口
app.get("/", (req, res) => {
  res.send("Socket.IO 信令服务器运行中");
});

// Socket.IO 连接处理
io.on("connection", (socket) => {
  console.log("用户连接:", socket.id);

  // 用户加入房间
  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    console.log(`用户 ${socket.id} 加入房间 ${roomId}`);
  });

  // 接收消息并广播给房间内其他用户
  socket.on("send-message", ({ roomId, message }) => {
    socket.to(roomId).emit("receive-message", message);
  });

  socket.on("disconnect", () => {
    console.log("用户断开连接:", socket.id);
  });
});

// 使用 Render 或 VPS 的环境变量端口，回退到3001
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`信令服务器启动: http://localhost:${PORT} 或公网端口 ${PORT}`);
});