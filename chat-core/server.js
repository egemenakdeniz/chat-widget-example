// chat-core/server.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Ably = require("ably");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const ABLY_API_KEY = process.env.ABLY_API_KEY;

if (!ABLY_API_KEY) {
  console.error("❌ ABLY_API_KEY .env içinde tanımlı olmalı!");
  process.exit(1);
}

// Ably client'ları
const rest = new Ably.Rest(ABLY_API_KEY);
const realtime = new Ably.Realtime(ABLY_API_KEY);

// ---------------------------------------------------------
// 1) /realtime/auth
//    Chat-Widget buraya clientId ile gelir, biz Ably tokenRequest döneriz.
// ---------------------------------------------------------
app.get("/realtime/auth", (req, res) => {
  const clientId = req.query.clientId || "anonymous-client";
  console.log("🔥 /realtime/auth hit:", clientId);

  rest.auth.createTokenRequest(
    { clientId },
    { key: ABLY_API_KEY },
    (err, tokenRequest) => {
      if (err) {
        console.error("Ably token request hatası:", err);
        return res.status(500).json({ error: "token_request_failed" });
      }
      console.log("✅ Token request oluşturuldu");
      return res.json(tokenRequest);
    }
  );
});

// ---------------------------------------------------------
// 2) History endpoint (şimdilik sabit "a a a"):
//    GET /v1/projects/:projectId/channels/:channelId/messages
//      ?clientId=...&limit=...
//
//    Şimdilik: Ably history çağırıyoruz ama text olarak hep "a a a" dönüyoruz.
// ---------------------------------------------------------
app.get(
  "/v1/projects/:projectId/channels/:channelId/messages",
  async (req, res) => {
    const { projectId, channelId } = req.params;
    const { clientId, limit } = req.query;

    const channelName = `proj.${projectId}.chan.${channelId}`;
    const channel = rest.channels.get(channelName);
    const lim = limit ? parseInt(limit, 10) : 20;

    try {
      const historyPage = await channel.history({ limit: lim });

      const items = historyPage.items.map((msg, idx) => {
        const ts = msg.timestamp
          ? new Date(msg.timestamp).toISOString()
          : new Date().toISOString();

        return {
          id: msg.id || `fake-${idx}`,
          projectId,
          channelId,
          clientId: clientId || "unknown",
          sender: "bot",
          text: "a a a", // 🔥 ŞİMDİLİK SABİT
          createdAt: ts
        };
      });

      return res.json({
        projectId,
        channelId,
        clientId: clientId || null,
        items
      });
    } catch (e) {
      console.error("Ably history hatası:", e);
      const now = new Date().toISOString();
      return res.json({
        projectId,
        channelId,
        clientId: clientId || null,
        items: [
          {
            id: "fake-1",
            projectId,
            channelId,
            clientId: clientId || "unknown",
            sender: "bot",
            text: "a a a", // 🔥 HATA DURUMUNDA DA SABİT
            createdAt: now
          }
        ]
      });
    }
  }
);

// ---------------------------------------------------------
// 3) Realtime Chat-Core:
//    Ably channel: proj.demo-project.chan.homepage
//    - Chat-Widget "message" event'i publish ediyor.
//    - Biz bu event'i dinleyip "deneme" cevabı publish ediyoruz.
//    İleride buraya AI core entegre edilecek.
// ---------------------------------------------------------

const PROJECT_ID = "demo-project";
const CHANNEL_ID = "homepage";
const CHANNEL_NAME = `proj.${PROJECT_ID}.chan.${CHANNEL_ID}`;

const rtChannel = realtime.channels.get(CHANNEL_NAME);

rtChannel.subscribe("message", (msg) => {
  const data = msg.data || {};
  console.log("📥 Chat-Core mesaj aldı:", data);

  // 🔒 Sonsuz loop'u engelle:
  // Bot'un kendi gönderdiği mesajlara cevap verme.
  if (data.sender === "bot" || data.clientId === "chat-core") {
    console.log("   ↳ Bot mesajı, cevap vermiyorum.");
    return;
  }

  // Buraya sadece USER mesajları düşecek.
  const reply = {
    projectId: data.projectId || PROJECT_ID,
    channelId: data.channelId || CHANNEL_ID,
    clientId: "chat-core",
    sender: "bot",
    text: "deneme", // Şimdilik sabit cevap
    createdAt: new Date().toISOString()
  };

  rtChannel.publish("message", reply, (err) => {
    if (err) {
      console.error("deneme cevabı publish hatası:", err);
    } else {
      console.log("📤 Chat-Core 'deneme' cevabı yayınladı");
    }
  });
});

// ---------------------------------------------------------
app.listen(PORT, () => {
  console.log(`✅ Chat-Core http://localhost:${PORT} üzerinde çalışıyor`);
  console.log(`   /realtime/auth endpoint hazır`);
  console.log(
    `   History endpoint: GET /v1/projects/:projectId/channels/:channelId/messages`
  );
  console.log(`   Realtime kanal: ${CHANNEL_NAME}, event: "message"`);
});
