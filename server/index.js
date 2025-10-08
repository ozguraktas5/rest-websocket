const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const cors = require("cors");

const app = express();
app.use(express.json());


// CORS AYARLARI
const corsOptions = {
    origin: (origin, cb) => {
        const allowed = [
            "https://example.com", 
            "http://localhost:3000",
            "http://127.0.0.1:5500",
            "http://localhost:5500"
        ];
        if (!origin) return cb(null, true);
        cb(null, allowed.includes(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
};

app.use(cors(corsOptions));

// REST ENDPOINTLERİ

app.get("/api/ping", (req,res) => {
    res.json({ ok: true, ts: Date.now() });
});

app.post("/api/echo", (req,res) => {
    res.json({ youSent: req.body });
});

// HTTP SERVER OLUŞTURMA & WS EKLEME

const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: "/ws" });

// BAĞLANTI OLUŞTURMA

wss.on("connection", (ws, req) => {
    console.log("Yeni bağlantı oluşturuldu.", req.socket.remoteAddress);
    ws.send(JSON.stringify({ msg: "hoşgeldiniz" }));

    ws.on("message", (message) => {
        console.log("received:", message);

        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({ broadcast: message.toString() }));
            }
        })
    });

    ws.on("close", () => {
        console.log("Bağlantı kapatıldı.");
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server ${PORT} portunda çalışıyor.`));