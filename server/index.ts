import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { WebSocket, WebSocketServer } from "ws";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { spawn } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.on("uncaughtException", (err) => { console.error("[UNCAUGHT]", err); });
process.on("unhandledRejection", (err) => { console.error("[UNHANDLED]", err); });

function safeOn(socket: any, event: string, handler: (data: any) => void) {
  socket.on(event, (data: any) => {
    try { handler(data); }
    catch (e) { console.error(`[socket ${event}]`, e); }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = Number(process.env.PORT) || 3000;

  // Состояние системы
  let systemSettings = {
    clubName: "Боулинг Центр",
    laneCount: 4,
    currency: "RUB",
    taxRate: 20,
    tvSettings: {
      themeId: "modern-dark",
      resolution: "1920x1080",
      scale: 100,
      showSpeed: true,
      showAverage: true,
      eventAnimations: true,
      showLeader: true,
      autoRefreshInterval: 30
    },
    dbSettings: {
      type: "sqlite",
      path: "./bowling.db"
    },
    mqttSettings: {
      enabled: false,
      brokerUrl: "mqtt://localhost",
      port: 1883,
      clientId: "bowling_server",
      topicPrefix: "bowling/lanes"
    }
  };

  let tariffs = [
    { id: "1", name: "Стандарт", price: 800 },
    { id: "2", name: "Студенческий", price: 500 },
    { id: "3", name: "Детский", price: 400 },
    { id: "4", name: "VIP", price: 1500 },
  ];

  let _messages: any[] = [];
  const messagesFilePath = path.join(__dirname, "..", "data", "messages.json");
  try {
    if (fs.existsSync(messagesFilePath)) {
      _messages = JSON.parse(fs.readFileSync(messagesFilePath, "utf8"));
    }
  } catch (e) {}

  const saveMessages = () => {
    try {
      const dir = path.dirname(messagesFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(messagesFilePath, JSON.stringify(_messages, null, 2));
    } catch (e) {}
  };

  function classifyResult(pinsHit: number, standingPins: number[], ballInFrame: number, isFoul: boolean) {
    if (isFoul) return "FOUL";
    if (ballInFrame === 1 && pinsHit === 10) return "STRIKE";
    if (ballInFrame === 2 && standingPins.length === 0 && pinsHit > 0) return "SPARE";
    if (ballInFrame === 1 && pinsHit === 0) return "GUTTER";
    if (ballInFrame === 2 && pinsHit === 0) return "MISS";
    if (pinsHit >= 10) return "STRIKE";
    return "OPEN";
  }

  let stats = {
    totalRevenue: 45200,
    gamesToday: 24,
    activeLanes: 0,
    centerLoad: 0,
    hourlyRevenue: [
      { hour: "10:00", revenue: 2400 },
      { hour: "12:00", revenue: 3600 },
      { hour: "14:00", revenue: 4800 },
      { hour: "16:00", revenue: 7200 },
      { hour: "18:00", revenue: 9600 },
      { hour: "20:00", revenue: 12000 },
      { hour: "22:00", revenue: 5600 },
    ],
    currentShift: {
      id: "1",
      startTime: new Date().toISOString(),
      endTime: undefined as string | undefined,
      isOpen: true,
      revenue: 15000,
      previousShiftRevenue: 12000,
      gamesCount: 24
    }
  };

  let lanesState: Record<number, any> = {};
  
  const initializeLanes = (count: number) => {
    const newLanes: Record<number, any> = {};
    for (let i = 1; i <= count; i++) {
      if (lanesState[i]) {
        newLanes[i] = lanesState[i];
      } else {
        newLanes[i] = { id: i, status: "free", players: [], currentFrame: 0, currentThrow: 0, timeLeft: 0, tariff: null };
      }
    }
    lanesState = newLanes;
  };

  initializeLanes(systemSettings.laneCount);

  // Таймер для уменьшения времени на дорожках
  setInterval(() => {
    let changed = false;
    Object.values(lanesState).forEach(lane => {
      if (lane.status === "busy" && lane.timeLeft > 0) {
        lane.timeLeft -= 1;
        if (lane.timeLeft <= 0) {
          lane.status = "free";
          addLog(`Время на дорожке ${lane.id} истекло.`);
        }
        changed = true;
      }
    });
    if (changed) io.emit("state:update", lanesState);
  }, 60000); // Каждую минуту

  const serverLogs: string[] = [];
  const addLog = (msg: string) => {
    const log = `[${new Date().toLocaleTimeString()}] ${msg}`;
    serverLogs.push(log);
    if (serverLogs.length > 50) serverLogs.shift();
    io.emit("server:log", log);
  };

  io.on("connection", (socket) => {
    addLog(`Новое подключение: ${socket.id}`);
    
    // Отправляем текущее состояние при подключении
    socket.emit("state:init", { 
      lanes: lanesState, 
      logs: serverLogs,
      settings: systemSettings,
      tariffs: tariffs,
      stats: stats
    });

    // Запуск игры
    socket.on("game:start", (data) => {
      const { laneId, players, duration, tariffId, paymentType } = data;
      const tariff = tariffs.find(t => t.id === tariffId);
      
      lanesState[laneId] = {
        id: laneId,
        status: "busy",
        players: players.map((name: string) => ({ name, totalScore: 0, frames: Array(10).fill(null).map(() => []) })),
        currentFrame: 0,
        currentPlayerIndex: 0,
        timeLeft: duration || 60,
        duration: duration || 60,
        tariff: tariff || null,
        paymentType: paymentType || "prepaid",
        isPaid: paymentType === "prepaid"
      };
      
      stats.activeLanes = Object.values(lanesState).filter(l => l.status === "busy").length;
      if (tariff) stats.totalRevenue += (tariff.price * ((duration || 60) / 60));
      
      addLog(`Игра запущена на дорожке ${laneId}. Игроки: ${players.join(", ")}. Время: ${duration} мин.`);
      io.emit("state:update", lanesState);
      io.emit("stats:update", stats);
    });

    // Управление временем
    socket.on("lane:add_time", (data) => {
      const { laneId, minutes } = data;
      if (lanesState[laneId] && lanesState[laneId].status === "busy") {
        lanesState[laneId].timeLeft += minutes;
        lanesState[laneId].duration += minutes;
        
        if (lanesState[laneId].tariff) {
          stats.totalRevenue += (lanesState[laneId].tariff.price * (minutes / 60));
          io.emit("stats:update", stats);
        }
        
        addLog(`Дорожка ${laneId}: добавлено ${minutes} мин.`);
        io.emit("state:update", lanesState);
      }
    });

    // Остановка игры
    socket.on("lane:stop", (laneId) => {
      if (lanesState[laneId]) {
        // Сохраняем в историю перед очисткой (упрощенно)
        const gameRecord = { ...lanesState[laneId], stoppedAt: new Date() };
        lanesState[laneId].lastGame = gameRecord;

        lanesState[laneId].status = "free";
        lanesState[laneId].timeLeft = 0;
        stats.activeLanes = Object.values(lanesState).filter(l => l.status === "busy").length;
        addLog(`Дорожка ${laneId}: игра остановлена вручную.`);
        io.emit("state:update", lanesState);
        io.emit("stats:update", stats);
      }
    });

    // Продление/редактирование настроек игры
    socket.on("game:update_settings", (data) => {
      const { laneId, duration, tariffId } = data;
      if (lanesState[laneId] && lanesState[laneId].status === "busy") {
        if (duration !== undefined) {
          const oldDuration = lanesState[laneId].duration || lanesState[laneId].timeLeft || 60;
          const diff = duration - oldDuration;
          lanesState[laneId].timeLeft += diff;
          lanesState[laneId].duration = duration;
          
          if (lanesState[laneId].tariff) {
             stats.totalRevenue += (lanesState[laneId].tariff.price * (diff / 60));
             io.emit("stats:update", stats);
          }
        }
        if (tariffId !== undefined) {
          const tariff = tariffs.find(t => t.id === tariffId);
          if (tariff) lanesState[laneId].tariff = tariff;
        }
        addLog(`Дорожка ${laneId}: настройки игры обновлены.`);
        io.emit("state:update", lanesState);
      }
    });

    // Установка статуса оплаты
    socket.on("game:set_paid", (data) => {
      const { laneId, isPaid } = data;
      if (lanesState[laneId] && lanesState[laneId].status === "busy") {
        lanesState[laneId].isPaid = isPaid;
        addLog(`Дорожка ${laneId}: статус оплаты изменен на ${isPaid ? "Оплачено" : "Долг"}.`);
        io.emit("state:update", lanesState);
      }
    });

    // Пауза игры
    socket.on("game:pause", (laneId) => {
      if (lanesState[laneId] && lanesState[laneId].status === "busy") {
        lanesState[laneId].status = "paused";
        addLog(`Дорожка ${laneId}: игра поставлена на паузу.`);
        io.emit("state:update", lanesState);
      }
    });

    // Возобновление игры
    socket.on("game:resume", (laneId) => {
      if (lanesState[laneId] && lanesState[laneId].status === "paused") {
        lanesState[laneId].status = "busy";
        addLog(`Дорожка ${laneId}: игра возобновлена.`);
        io.emit("state:update", lanesState);
      }
    });

    // Открытие смены
    socket.on("shift:open", () => {
      if (!stats.currentShift || !stats.currentShift.isOpen) {
        stats.currentShift = {
          id: Date.now().toString(),
          startTime: new Date().toISOString(),
          endTime: undefined as string | undefined,
          isOpen: true,
          revenue: 0,
          previousShiftRevenue: stats.currentShift?.revenue || stats.totalRevenue,
          gamesCount: 0
        };
        addLog(`Смена открыта.`);
        io.emit("stats:update", stats);
      }
    });

    // Закрытие смены
    socket.on("shift:close", () => {
      if (stats.currentShift && stats.currentShift.isOpen) {
        const closedRev = stats.currentShift.revenue;
        addLog(`Смена закрыта. Выручка: ${closedRev}`);
        stats.currentShift = {
          id: (Date.now() + 1).toString(),
          startTime: new Date().toISOString(),
          endTime: new Date().toISOString(),
          isOpen: false,
          revenue: closedRev,
          previousShiftRevenue: closedRev,
          gamesCount: stats.currentShift.gamesCount
        };
        io.emit("stats:update", stats);
      }
    });

    // Добавление игрока в активную игру
    socket.on("game:add_player", (data) => {
      const { laneId, playerName } = data;
      if (lanesState[laneId] && lanesState[laneId].status === "busy") {
        lanesState[laneId].players.push({
          name: playerName,
          totalScore: 0,
          frames: Array(10).fill(null).map(() => [])
        });
        addLog(`Дорожка ${laneId}: добавлен игрок ${playerName}.`);
        io.emit("state:update", lanesState);
      }
    });

    // Удаление игрока из активной игры
    socket.on("game:remove_player", (data) => {
      const { laneId, playerIndex } = data;
      if (lanesState[laneId] && lanesState[laneId].status === "busy") {
        const removed = lanesState[laneId].players.splice(playerIndex, 1);
        if (removed.length > 0) {
          addLog(`Дорожка ${laneId}: удален игрок ${removed[0].name}.`);
          // Корректируем currentPlayerIndex если нужно
          if (lanesState[laneId].currentPlayerIndex >= lanesState[laneId].players.length) {
            lanesState[laneId].currentPlayerIndex = 0;
          }
        }
        io.emit("state:update", lanesState);
      }
    });

    // Редактирование счета
    socket.on("game:edit_score", (data) => {
      const { laneId, playerIndex, frameIndex, rollIndex, value } = data;
      if (lanesState[laneId] && lanesState[laneId].players[playerIndex]) {
        const player = lanesState[laneId].players[playerIndex];
        if (player.frames[frameIndex]) {
          player.frames[frameIndex][rollIndex] = value;
          // Пересчет totalScore (упрощенно, без учета бонусов страйков/спэров для простоты при ручном вводе)
          player.totalScore = player.frames.reduce((sum: number, frame: number[]) => 
            sum + frame.reduce((fSum, roll) => fSum + (roll || 0), 0), 0);
          
          addLog(`Дорожка ${laneId}: изменен счет игрока ${player.name} (Фрейм ${frameIndex + 1}, Бросок ${rollIndex + 1}) на ${value}.`);
          io.emit("state:update", lanesState);
        }
      }
    });

    // Повторное открытие закрытой игры
    socket.on("game:reopen", (laneId) => {
      if (lanesState[laneId] && lanesState[laneId].lastGame) {
        lanesState[laneId] = { ...lanesState[laneId].lastGame, status: "busy" };
        stats.activeLanes = Object.values(lanesState).filter(l => l.status === "busy").length;
        addLog(`Дорожка ${laneId}: игра возобновлена.`);
        io.emit("state:update", lanesState);
        io.emit("stats:update", stats);
      }
    });

    // Перенос игры на другую дорожку
    socket.on("game:transfer", (data) => {
      const { laneId, targetLaneId } = data;
      if (lanesState[laneId] && lanesState[targetLaneId] && lanesState[targetLaneId].status === "free") {
        const gameData = { ...lanesState[laneId], id: targetLaneId };
        lanesState[targetLaneId] = gameData;
        
        // Очищаем старую дорожку
        lanesState[laneId] = {
          id: laneId,
          status: "free",
          players: [],
          currentFrame: 0,
          currentPlayerIndex: 0,
          timeLeft: 0,
          duration: 0,
          tariff: null,
          paymentType: "prepaid",
          isPaid: false
        };
        
        addLog(`Игра перенесена с дорожки ${laneId} на дорожку ${targetLaneId}.`);
        io.emit("state:update", lanesState);
      }
    });

    // Дорожка на дорожку (связывание)
    socket.on("game:link_lanes", (data) => {
      const { laneId, targetLaneId } = data;
      if (lanesState[laneId] && lanesState[targetLaneId]) {
        // Если они уже связаны, отвязываем
        if (lanesState[laneId].linkedLaneId === targetLaneId) {
          lanesState[laneId].linkedLaneId = undefined;
          lanesState[targetLaneId].linkedLaneId = undefined;
          addLog(`Связь между дорожками ${laneId} и ${targetLaneId} разорвана.`);
        } else {
          lanesState[laneId].linkedLaneId = targetLaneId;
          lanesState[targetLaneId].linkedLaneId = laneId;
          addLog(`Дорожки ${laneId} и ${targetLaneId} связаны (режим "Дорожка на дорожку").`);
        }
        io.emit("state:update", lanesState);
      }
    });

    // Переименование игрока
    socket.on("game:rename_player", (data) => {
      const { laneId, playerIndex, newName } = data;
      if (lanesState[laneId] && lanesState[laneId].players[playerIndex]) {
        const oldName = lanesState[laneId].players[playerIndex].name;
        lanesState[laneId].players[playerIndex].name = newName;
        addLog(`Дорожка ${laneId}: игрок ${oldName} переименован в ${newName}.`);
        io.emit("state:update", lanesState);
      }
    });

    // Обновление тарифов
    socket.on("tariffs:update", (newTariffs) => {
      tariffs = newTariffs;
      addLog(`Тарифы обновлены.`);
      io.emit("tariffs:update", tariffs);
    });

    // Обновление настроек
    socket.on("settings:update", (newSettings) => {
      const oldLaneCount = systemSettings.laneCount;
      systemSettings = newSettings;
      
      if (systemSettings.laneCount !== oldLaneCount) {
        initializeLanes(systemSettings.laneCount);
        addLog(`Количество дорожек изменено на ${systemSettings.laneCount}.`);
        io.emit("state:update", lanesState);
      }

      addLog(`Настройки системы обновлены.`);
      io.emit("settings:update", systemSettings);
    });

    // Симуляция броска (заглушка)
    safeOn(socket, "game:simulate_throw", (data: any) => {
      const { laneId } = data || {};
      const lane = lanesState[laneId];
      if (!lane || lane.status !== "busy") return;
      if (lane.currentFrame >= 10) return;

      const player = lane.players?.[lane.currentPlayerIndex];
      if (!player) return;
      if (!Array.isArray(player.frames)) player.frames = Array(10).fill(null).map(() => []);

      const frameIndex = lane.currentFrame;
      let currentFrame = player.frames[frameIndex];
      if (!Array.isArray(currentFrame)) {
        currentFrame = [];
        player.frames[frameIndex] = currentFrame;
      }

      const currentSum = currentFrame.reduce((a: number, b: number) => a + (Number(b) || 0), 0) || 0;
      const remainingPins = Math.max(0, 10 - currentSum);
      const pinsHit = Math.floor(Math.random() * (remainingPins + 1));
      
      currentFrame.push(pinsHit);
      addLog(`Дорожка ${laneId}: Игрок ${player.name} сбил ${pinsHit} кеглей (Бросок ${currentFrame.length})`);

      // Переход хода или фрейма
      let nextPlayer = false;
      if (pinsHit === 10 && currentFrame.length === 1) {
        // Страйк
        nextPlayer = true;
      } else if (currentFrame.length >= 2) {
        // Второй бросок завершен
        nextPlayer = true;
      }

      if (nextPlayer) {
        lane.currentPlayerIndex = (lane.currentPlayerIndex + 1) % lane.players.length;
        if (lane.currentPlayerIndex === 0) {
          lane.currentFrame++;
        }
      }

      // Проверка завершения игры
      if (lane.currentFrame >= 10) {
        lane.status = "free";
        addLog(`Игра на дорожке ${laneId} завершена!`);
      }

      io.emit("state:update", lanesState);
    });

    socket.on("disconnect", () => {
      addLog(`Клиент отключился: ${socket.id}`);
    });
  });

  const PYTHON_PORT = 8001;
  const PYTHON_BACKEND_URL = `http://127.0.0.1:${PYTHON_PORT}`;
  const PYTHON_WS_URL = `ws://127.0.0.1:${PYTHON_PORT}/ws`;

  // Start Python backend process
  let pythonProc: any = null;
  const startPythonBackend = () => {
    try {
      pythonProc = spawn("python3", ["-m", "server.main"], {
        cwd: path.join(__dirname, ".."),
        env: { ...process.env, PORT: undefined, PYTHON_PORT: String(PYTHON_PORT), PYTHONPATH: path.join(__dirname, "lib"), PYTHONUNBUFFERED: "1" },
        stdio: ["ignore", "pipe", "pipe"]
      });
      pythonProc.stdout?.on("data", (d: Buffer) => {
        const text = d.toString().trim();
        if (text) console.log(`[Python] ${text}`);
      });
      pythonProc.stderr?.on("data", (d: Buffer) => {
        const text = d.toString().trim();
        if (text) console.error(`[Python ERR] ${text}`);
      });
      pythonProc.on("exit", (code: number | null) => {
        console.log(`[Python] Server exited with code ${code}, restarting in 3s...`);
        setTimeout(startPythonBackend, 3000);
      });
    } catch (e) {
      console.error("[Python] Spawn error:", e);
    }
  };
  startPythonBackend();

  // Native WebSocket Server on /ws for FrontDesk & Display clients
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const broadcastWS = (type: string, data: any) => {
    const payload = JSON.stringify({ type, data });
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  };

  wss.on("connection", (ws) => {
    addLog(`[WS] Клиент подключился к /ws`);
    ws.send(JSON.stringify({
      type: "INIT_STATE",
      data: {
        lanes: Object.values(lanesState),
        settings: systemSettings,
        stats: stats,
        timestamp: Math.floor(Date.now() / 1000)
      }
    }));

    ws.on("message", (msg) => {
      try {
        const parsed = JSON.parse(msg.toString());
        if (parsed.action === "ping") {
          ws.send(JSON.stringify({ type: "PONG", timestamp: Date.now() }));
        }
      } catch (err) {}
    });
  });

  // Client connection to Python Backend :8001/ws
  const connectToPythonBackend = () => {
    try {
      const pyWsClient = new WebSocket(PYTHON_WS_URL);
      pyWsClient.on("open", () => {
        addLog(`[BRIDGE] Подключено к Python backend (${PYTHON_WS_URL})`);
      });
      pyWsClient.on("message", (data) => {
        try {
          const evt = JSON.parse(data.toString());
          broadcastWS(evt.type, evt.data);
          if (evt.type === "STATUS" || evt.type === "GAME_UPDATE") {
            const lane = evt.data.lane;
            if (lane && lane.id) {
              lanesState[lane.id] = { ...lanesState[lane.id], ...lane };
              io.emit("state:update", lanesState);
            }
          }
        } catch (err) {}
      });
      pyWsClient.on("close", () => {
        setTimeout(connectToPythonBackend, 3000);
      });
      pyWsClient.on("error", () => {});
    } catch (err) {
      setTimeout(connectToPythonBackend, 3000);
    }
  };
  connectToPythonBackend();

  // Proxy /api/* to Python backend if reachable, with fallback to local state
  app.use("/api", async (req, res, next) => {
    try {
      const targetUrl = `${PYTHON_BACKEND_URL}/api${req.url}`;
      const method = req.method;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const body = ["POST", "PUT", "PATCH"].includes(method) ? JSON.stringify(req.body) : undefined;

      const isSlowRoute = req.url.startsWith("/camera") || req.url.startsWith("/discovery");
      const pyRes = await fetch(targetUrl, {
        method,
        headers,
        body,
        signal: AbortSignal.timeout(isSlowRoute ? 6000 : 1500)
      });

      if (pyRes.ok) {
        const pyData = await pyRes.json();
        return res.status(pyRes.status).json(pyData);
      }
    } catch (err) {}
    next();
  });

  // BoWSys REST API
  // Custom themes storage (prevents 404 on /api/themes/custom and persists AdminPanel custom themes)
app.get("/api/themes/custom", async (_req, res) => {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const file = path.resolve("data/custom-themes.json");
    const raw = await fs.readFile(file, "utf-8");
    res.json(JSON.parse(raw));
  } catch {
    res.json([]);
  }
});

app.post("/api/themes/custom", async (req, res) => {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const file = path.resolve("data/custom-themes.json");
    await fs.mkdir(path.dirname(file), { recursive: true });
    const list = Array.isArray(req.body) ? req.body : (req.body?.themes ?? []);
    await fs.writeFile(file, JSON.stringify(list, null, 2), "utf-8");
    res.json({ ok: true, themes: list });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.get("/api/messages", (req, res) => {
    const now = Date.now() / 1000;
    res.json({ messages: _messages.filter(m => m.expires_at > now) });
  });

  app.post("/api/messages", (req, res) => {
    const { text, lanes, severity, ttl_minutes } = req.body || {};
    if (!text) return res.status(400).json({ error: "Text required" });
    const ttl = ttl_minutes !== undefined ? parseInt(ttl_minutes) : 60;
    const expiresAt = ttl > 0 ? (Date.now() / 1000 + ttl * 60) : (Date.now() / 1000 + 86400 * 365);
    const msg = {
      id: Date.now(),
      text: String(text).slice(0, 200),
      lanes: lanes || "all",
      severity: severity || "info",
      created_at: Date.now() / 1000,
      expires_at: expiresAt
    };
    _messages.push(msg);
    saveMessages();
    io.emit("message:new", msg);
    res.json({ success: true, message: msg });
  });

  app.delete("/api/messages/:id", (req, res) => {
    const msgId = parseInt(req.params.id);
    _messages = _messages.filter(m => m.id !== msgId);
    saveMessages();
    io.emit("message:clear", { id: msgId });
    res.json({ success: true, id: msgId });
  });

  app.get("/api/tariffs", (req, res) => {
    res.json({ tariffs });
  });

  app.post("/api/tariffs", (req, res) => {
    const { newTariffs } = req.body || {};
    if (Array.isArray(newTariffs)) {
      tariffs = newTariffs;
      addLog(`Тарифы обновлены через REST API.`);
      io.emit("tariffs:update", tariffs);
      return res.json({ success: true, tariffs });
    }
    res.status(400).json({ error: "Invalid tariffs array" });
  });

  app.get("/api/lanes", (req, res) => {
    res.json({ lanes: Object.values(lanesState) });
  });

  app.get("/api/lanes/:id", (req, res) => {
    const lane = lanesState[parseInt(req.params.id)];
    if (lane) return res.json({ lane });
    res.status(404).json({ error: "Lane not found" });
  });

  app.post("/api/lanes/:id/start", (req, res) => {
    const laneId = parseInt(req.params.id);
    const { players, duration, tariffId, paymentType } = req.body || {};
    const tariff = tariffs.find(t => t.id === tariffId) || tariffs[0];
    
    lanesState[laneId] = {
      id: laneId,
      status: "busy",
      players: (players && players.length > 0 ? players : ["Игрок 1"]).map((name: string) => ({
        name,
        totalScore: 0,
        frames: Array(10).fill(null).map(() => [])
      })),
      currentFrame: 0,
      currentPlayerIndex: 0,
      timeLeft: duration || 60,
      duration: duration || 60,
      tariff: tariff || null,
      paymentType: paymentType || "prepaid",
      isPaid: paymentType === "prepaid",
      spd_cms: 880,
      to_pins_ms: 227,
      standingPins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    };
    
    stats.activeLanes = Object.values(lanesState).filter(l => l.status === "busy").length;
    addLog(`[REST] Игра запущена на дорожке ${laneId}.`);
    io.emit("state:update", lanesState);
    io.emit("stats:update", stats);
    res.json({ success: true, lane: lanesState[laneId] });
  });

  app.post("/api/lanes/:id/stop", (req, res) => {
    const laneId = parseInt(req.params.id);
    if (lanesState[laneId]) {
      lanesState[laneId].lastGame = { ...lanesState[laneId], stoppedAt: new Date() };
      lanesState[laneId].status = "free";
      lanesState[laneId].timeLeft = 0;
      stats.activeLanes = Object.values(lanesState).filter(l => l.status === "busy").length;
      addLog(`[REST] Дорожка ${laneId} остановлена.`);
      io.emit("state:update", lanesState);
      io.emit("stats:update", stats);
      return res.json({ success: true, laneId });
    }
    res.status(404).json({ error: "Lane not found" });
  });

  app.post("/api/lanes/:id/manual_shot", (req, res) => {
    const laneId = parseInt(req.params.id);
    const lane = lanesState[laneId];
    if (!lane || lane.status !== "busy") {
      return res.status(400).json({ error: "Lane not active" });
    }
    const { pins_hit, is_foul } = req.body || {};
    const pinsHit = Math.min(10, Math.max(0, parseInt(pins_hit) || 0));
    const player = lane.players[lane.currentPlayerIndex];
    if (!player.frames[lane.currentFrame]) {
      player.frames[lane.currentFrame] = [];
    }
    const currentFrame = player.frames[lane.currentFrame];

    const hit = is_foul ? 0 : pinsHit;
    currentFrame.push(hit);
    player.totalScore = player.frames.reduce((s: number, f: number[]) => s + (f ? f.reduce((a, b) => a + (b || 0), 0) : 0), 0);

    // Update standing pins
    const leftCount = Math.max(0, 10 - hit);
    lane.standingPins = Array.from({ length: leftCount }, (_, i) => i + 1);
    lane.foul = Boolean(is_foul);

    const resultType = classifyResult(hit, lane.standingPins, currentFrame.length, Boolean(is_foul));
    if (resultType) {
      lane.event_banner = {
        type: resultType,
        triggered_at: Date.now() / 1000,
        payload: { pins_knocked: hit, standing: lane.standingPins }
      };
    }

    let nextPlayer = false;
    if (hit === 10 && currentFrame.length === 1) {
      nextPlayer = true;
    } else if (currentFrame.length >= 2) {
      nextPlayer = true;
    }

    if (nextPlayer) {
      lane.currentPlayerIndex = (lane.currentPlayerIndex + 1) % lane.players.length;
      if (lane.currentPlayerIndex === 0) {
        lane.currentFrame++;
      }
      lane.standingPins = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    }

    if (lane.currentFrame >= 10) {
      lane.status = "free";
      stats.activeLanes = Object.values(lanesState).filter(l => l.status === "busy").length;
    }

    addLog(`[REST] Ручной бросок на дорожке ${laneId}: ${pinsHit} кеглей (Игрок ${player.name})`);
    io.emit("state:update", lanesState);
    io.emit("stats:update", stats);
    res.json({ success: true, lane });
  });

  app.get("/api/registry", (req, res) => {
    res.json({
      updated: Math.floor(Date.now() / 1000),
      devices: {
        fbox_lane1: {
          type: "fbox",
          ip: "192.168.2.91",
          version: "5.1.0",
          uptime_s: 3600,
          status: "ok",
          relays: { PWR: 1, CYC: 0, "1_2": 0 }
        },
        fbox_lane2: {
          type: "fbox",
          ip: "192.168.2.92",
          version: "5.1.0",
          uptime_s: 2400,
          status: "ok",
          relays: { PWR: 0, CYC: 0, "1_2": 0 }
        }
      }
    });
  });

  // Fallback Camera API endpoints if Python backend is not active
  let mockCameraConfig = {
    enabled: true,
    mode: "classic",
    timeout_ms: 800,
    axis_url: "http://192.168.2.151/axis-cgi/jpg/image.cgi",
    lanes: {
      "1": { lane_id: 1, url: "http://192.168.2.151/axis-cgi/jpg/image.cgi", is_calibrated: true, pin_radius_px: 25 },
      "2": { lane_id: 2, url: "http://192.168.2.152/axis-cgi/jpg/image.cgi", is_calibrated: true, pin_radius_px: 25 },
      "3": { lane_id: 3, url: "http://192.168.2.153/axis-cgi/jpg/image.cgi", is_calibrated: false, pin_radius_px: 25 },
      "4": { lane_id: 4, url: "http://192.168.2.154/axis-cgi/jpg/image.cgi", is_calibrated: false, pin_radius_px: 25 }
    }
  };

  const defaultPinPositions = {
    "1": [640, 720], "2": [560, 680], "3": [720, 680],
    "4": [480, 640], "5": [640, 640], "6": [800, 640],
    "7": [400, 600], "8": [560, 600], "9": [720, 600], "10": [880, 600]
  };

  let mockCalibrations: Record<number, any> = {
    1: { lane_id: "lane1", resolution: [1280, 800], pin_radius_px: 25, pin_positions: { ...defaultPinPositions } },
    2: { lane_id: "lane2", resolution: [1280, 800], pin_radius_px: 25, pin_positions: { ...defaultPinPositions } }
  };

  app.get("/api/camera/config", (req, res) => {
    res.json(mockCameraConfig);
  });

  app.post("/api/camera/config", (req, res) => {
    mockCameraConfig = { ...mockCameraConfig, ...req.body };
    res.json({ success: true, ...mockCameraConfig });
  });

  app.post("/api/camera/bind", (req, res) => {
    const { laneId, url } = req.body || {};
    if (laneId && url) {
      if (!mockCameraConfig.lanes[laneId]) {
        mockCameraConfig.lanes[laneId] = { lane_id: laneId, url, is_calibrated: false, pin_radius_px: 25 };
      } else {
        mockCameraConfig.lanes[laneId].url = url;
      }
      return res.json({ success: true, laneId, url });
    }
    res.status(400).json({ error: "laneId and url required" });
  });

  const fetchCameraSnapshotOrFallback = async (laneId: number) => {
    const laneCam = mockCameraConfig.lanes[String(laneId)] || mockCameraConfig.lanes[laneId];
    let cameraUrl = laneCam?.url || mockCameraConfig.axis_url || `http://192.168.2.${150 + laneId}/axis-cgi/jpg/image.cgi`;
    if (!cameraUrl.startsWith("http://") && !cameraUrl.startsWith("https://")) {
      cameraUrl = `http://${cameraUrl}`;
    }
    if (!cameraUrl.includes("/axis-cgi/")) {
      cameraUrl = `${cameraUrl.replace(/\/+$/, "")}/axis-cgi/jpg/image.cgi`;
    }

    try {
      const camRes = await fetch(cameraUrl, { signal: AbortSignal.timeout(3500) });
      if (camRes.ok) {
        const buf = Buffer.from(await camRes.arrayBuffer());
        if (buf.length > 500) {
          return {
            success: true,
            lane_id: laneId,
            image: `data:image/jpeg;base64,${buf.toString("base64")}`,
            width: 1280,
            height: 800,
            is_live: true,
            url: cameraUrl
          };
        }
      }
    } catch (err: any) {
      console.warn(`[Camera] Direct fetch from ${cameraUrl} failed: ${err.message}`);
    }

    // Reference image fallback
    const refPaths = [
      path.join(__dirname, "..", "data", `lane${laneId}_reference.jpg`),
      path.join(__dirname, "..", "data", "lane1_reference.jpg")
    ];
    for (const refP of refPaths) {
      if (fs.existsSync(refP)) {
        const buf = fs.readFileSync(refP);
        return {
          success: true,
          lane_id: laneId,
          image: `data:image/jpeg;base64,${buf.toString("base64")}`,
          width: 1280,
          height: 800,
          is_live: false,
          warning: `Камера ${cameraUrl} недоступна. Отображен сохраненный эталонный кадр дорожки.`,
          url: cameraUrl
        };
      }
    }

    return {
      success: false,
      lane_id: laneId,
      image: "",
      width: 1280,
      height: 800,
      is_live: false,
      error: `Камера ${cameraUrl} недоступна`
    };
  };

  app.get("/api/camera/:laneId/calibration", async (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    const calib = mockCalibrations[laneId] || {
      lane_id: `lane${laneId}`,
      resolution: [1280, 800],
      pin_radius_px: 25,
      pin_positions: { ...defaultPinPositions }
    };
    const snapData = await fetchCameraSnapshotOrFallback(laneId);
    res.json({
      lane_id: laneId,
      calibration: calib,
      snapshot: snapData.image,
      is_live: snapData.is_live,
      warning: snapData.warning,
      url: snapData.url
    });
  });

  app.post("/api/camera/:laneId/calibration", (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    mockCalibrations[laneId] = {
      lane_id: `lane${laneId}`,
      resolution: [1280, 800],
      pin_radius_px: req.body.pin_radius_px || 25,
      pin_positions: req.body.pin_positions || defaultPinPositions
    };
    if (mockCameraConfig.lanes[laneId]) {
      mockCameraConfig.lanes[laneId].is_calibrated = true;
    }
    res.json({ success: true, lane_id: laneId, calibration: mockCalibrations[laneId] });
  });

  app.post("/api/camera/:laneId/calibrate/auto", (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    res.json({ success: true, lane_id: laneId, pin_positions: defaultPinPositions, count: 10 });
  });

  app.get("/api/camera/:laneId/snapshot", async (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    const snapData = await fetchCameraSnapshotOrFallback(laneId);
    res.json(snapData);
  });

  app.post("/api/camera/:laneId/test", async (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    const snapData = await fetchCameraSnapshotOrFallback(laneId);
    res.json({
      success: true,
      lane_id: String(laneId),
      standing_pins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      fallen_pins: [],
      uncertain: false,
      ratios: { 1: 0.95, 2: 0.92, 3: 0.94, 4: 0.88, 5: 0.96, 6: 0.89, 7: 0.87, 8: 0.91, 9: 0.93, 10: 0.86 },
      statuses: { 1: "standing", 2: "standing", 3: "standing", 4: "standing", 5: "standing", 6: "standing", 7: "standing", 8: "standing", 9: "standing", 10: "standing" },
      elapsed_ms: 12.4,
      annotated_image: snapData.image,
      pin_count: 10,
      is_live: snapData.is_live
    });
  });

  // ==================== TV DISPLAY & SIGNAGE API ====================

  app.use("/tv", express.static(path.join(__dirname, "static", "tv")));
  app.get("/tv", (req, res) => {
    res.sendFile(path.join(__dirname, "static", "tv", "index.html"));
  });

  app.get("/api/tv/whoami", (req, res) => {
    const clientIp = req.socket.remoteAddress || "127.0.0.1";
    res.json({ lane_id: null, ip: clientIp });
  });

  app.get("/api/display/lane/:laneId", (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    const lane = lanesState[laneId] || { id: laneId, status: "free" };
    const currIdx = lane.currentPlayerIndex || 0;
    const numPlayers = (lane.players || []).length;
    const spdCms = lane.spd_cms || 0;
    const isValidSpd = spdCms > 0;
    const standingPins = lane.standingPins || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    const now = Date.now() / 1000;
    const activeMessages = _messages.filter(m => m.expires_at > now && (m.lanes === "all" || (Array.isArray(m.lanes) && m.lanes.includes(String(laneId)))));
    const eb = lane.event_banner;
    const activeBanner = eb && (now - eb.triggered_at < 5) ? eb : null;

    res.json({
      lane_id: laneId,
      status: lane.status || "free",
      club_name: systemSettings.clubName,
      tariff: lane.tariff || { name: "Стандарт" },
      game: {
        active: lane.status === "busy",
        status: lane.status || "free",
        current_player_index: currIdx,
        frame: lane.currentFrame || 1,
        ball: lane.ball_in_frame || 1,
        ball_in_frame: lane.ball_in_frame || 1,
        time_left_sec: lane.timeLeft || 0,
        time_left_min: Math.floor((lane.timeLeft || 0) / 60)
      },
      players: (lane.players || []).map((p: any, idx: number) => {
        const frames = (p.frames || []).map((f: any, fIdx: number) => {
          const rolls = Array.isArray(f) ? f : (f?.rolls || []);
          const sum = rolls.reduce((a: number, b: number) => a + Number(b || 0), 0);
          return {
            rolls,
            score: (p.frames || []).slice(0, fIdx + 1).flat().reduce((a: number, b: number) => a + Number(b || 0), 0),
            is_strike: rolls.length === 1 && sum === 10,
            is_spare: rolls.length === 2 && sum === 10
          };
        });
        const hasStrike = frames.some((f: any) => f.is_strike);
        const hasSpare = frames.some((f: any) => f.is_spare);
        const stickers: string[] = p.stickers || [];
        if (hasStrike && !stickers.includes("strike")) stickers.push("strike");
        if (hasSpare && !stickers.includes("spare")) stickers.push("spare");

        return {
          slot: idx,
          name: p.name || "Игрок",
          total_score: (p.frames || []).flat().reduce((a: number, b: number) => a + Number(b || 0), 0),
          is_active: idx === currIdx,
          is_next: numPlayers > 1 && idx === (currIdx + 1) % numPlayers,
          frames,
          stickers
        };
      }),
      pins: {
        standing: standingPins,
        last_knocked: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(p => !standingPins.includes(p))
      },
      last_shot: {
        speed_cms: spdCms,
        speed_kmh: isValidSpd ? Number((spdCms * 0.036).toFixed(1)) : 0.0,
        is_valid: isValidSpd,
        pins_knocked: 10 - standingPins.length,
        result: standingPins.length === 0 ? "strike" : "open"
      },
      event_banner: activeBanner,
      messages: activeMessages,
      theme: systemSettings.tvSettings.themeId || "modern-dark",
      updated_at: Date.now() / 1000
    });
  });

  app.get("/api/display/lane/:laneId/theme", (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    res.json({ lane_id: laneId, theme: systemSettings.tvSettings.themeId || "modern-dark" });
  });

  app.post("/api/display/lane/:laneId/theme", (req, res) => {
    const laneId = parseInt(req.params.laneId) || 1;
    const theme = req.body.theme || "modern-dark";
    systemSettings.tvSettings.themeId = theme;
    res.json({ success: true, lane_id: laneId, theme });
  });

  app.get("/frontdesk", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontdesk", "index.html"));
  });

  // Vite middleware для разработки
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Adjust path for production
    app.use(express.static(path.join(__dirname, "..", "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "..", "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
  });
}

startServer();
