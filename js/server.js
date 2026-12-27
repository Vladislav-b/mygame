const http = require("node:http")
const fs = require("node:fs")
const path = require("node:path")
const { WebSocketServer, WebSocket } = require("ws")

const HOST = process.env.HOST || "0.0.0.0"
const PORT = Number(process.env.PORT) || 3000
const ROOT = path.resolve(__dirname, "..")
const WORLD_WIDTH = 800
const WORLD_HEIGHT = 576
const rooms = new Map()
const TARGET_SCORE = 50
const TICK_RATE = 1 / 60
const SNAPSHOT_INTERVAL = 3
const PLATFORMS = [
    { x: 0, y: WORLD_HEIGHT - 32, width: WORLD_WIDTH, height: 32 },
    { x: 64, y: 464, width: 192, height: 32 },
    { x: 544, y: 464, width: 192, height: 32 },
    { x: 304, y: 400, width: 192, height: 32 },
    { x: 176, y: 320, width: 160, height: 32 },
    { x: 464, y: 320, width: 160, height: 32 },
    { x: 320, y: 240, width: 160, height: 32 }
]

function createPlayer(id) {
    return {
        id,
        count: 0,
        x: id === 1 ? 744 : 16,
        y: WORLD_HEIGHT - 80,
        width: 40,
        height: 48,
        speed: 180,
        color: id === 1 ? "#0d55f2" : "#f80735",
        velocityY: 0,
        gravity: 1800,
        jumpForce: -600,
        isGrounded: false
    }
}

function createGift() {
    return {
        isCatch: false,
        x: Math.floor(Math.random() * (WORLD_WIDTH - 20 + 1)),
        y: 0,
        width: 20,
        height: 20,
        color: "#34ebeb",
        velocityY: 0,
        gravity: 1800,
        isGrounded: false
    }
}

function createState() {
    return {
        started: false,
        winner: null,
        players: [createPlayer(1), createPlayer(2)],
        gift: createGift()
    }
}

function send(socket, message) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message))
    }
}

function broadcastState(room) {
    const message = { type: "state", state: room.state }
    room.clients.forEach((client) => {
        if (client) send(client, message)
    })
}

function sendError(socket, message) {
    send(socket, { type: "error", message })
}

function makeRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    let code
    do {
        code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
    } while (rooms.has(code))
    return code
}

function assignPlayer(socket, room, playerId, roomCode) {
    socket.roomCode = roomCode
    socket.playerId = playerId
    room.clients[playerId - 1] = socket
    send(socket, { type: "room", roomCode, playerId })
    broadcastState(room)
}

function resetRoom(room) {
    room.state = createState()
    room.state.started = room.clients.every(Boolean)
    room.inputs = [{ left: false, right: false, jump: false }, { left: false, right: false, jump: false }]
}

function handleMessage(socket, rawMessage) {
    let message
    try {
        message = JSON.parse(rawMessage.toString())
    } catch {
        sendError(socket, "Некорректное сообщение.")
        return
    }

    if (message.type === "create") {
        if (socket.roomCode) {
            sendError(socket, "Вы уже подключены к комнате.")
            return
        }

        const roomCode = makeRoomCode()
        const room = { clients: [null, null], state: createState(), inputs: [{}, {}] }
        rooms.set(roomCode, room)
        assignPlayer(socket, room, 1, roomCode)
        return
    }

    if (message.type === "join") {
        const roomCode = typeof message.roomCode === "string" ? message.roomCode.toUpperCase() : ""
        const room = rooms.get(roomCode)
        if (!room) {
            sendError(socket, "Комната не найдена. Проверьте код и попробуйте снова.")
            return
        }
        if (room.clients[1]) {
            sendError(socket, "В этой комнате уже два игрока.")
            return
        }

        assignPlayer(socket, room, 2, roomCode)
        room.state.started = true
        broadcastState(room)
        return
    }

    const room = rooms.get(socket.roomCode)
    if (!room || !socket.playerId) {
        sendError(socket, "Сначала создайте комнату или подключитесь к ней.")
        return
    }

    if (message.type === "input") {
        const input = message.input || {}
        room.inputs[socket.playerId - 1] = {
            left: input.left === true,
            right: input.right === true,
            jump: input.jump === true
        }
    } else if (message.type === "restart" && room.state.winner) {
        resetRoom(room)
        broadcastState(room)
    }
}

function intersectsHorizontally(player, x, platform) {
    const horizontalOverlap = x < platform.x + platform.width && x + player.width > platform.x
    const verticalOverlap = player.y < platform.y + platform.height && player.y + player.height > platform.y
    return !(horizontalOverlap && verticalOverlap)
}

function updatePlayer(player, input) {
    const deltaTime = TICK_RATE
    if (input.left) {
        const nextX = Math.max(0, player.x - player.speed * deltaTime)
        if (PLATFORMS.every(platform => intersectsHorizontally(player, nextX, platform))) {
            player.x = nextX
        }
    }
    if (input.right) {
        const nextX = Math.min(WORLD_WIDTH - player.width, player.x + player.speed * deltaTime)
        if (PLATFORMS.every(platform => intersectsHorizontally(player, nextX, platform))) {
            player.x = nextX
        }
    }
    if (input.jump && player.isGrounded && player.y > 0) {
        player.velocityY = player.jumpForce
        player.isGrounded = false
    }

    const previousY = player.y
    player.velocityY += player.gravity * deltaTime
    player.y += player.velocityY * deltaTime
    player.isGrounded = false

    for (const platform of PLATFORMS) {
        const horizontalOverlap = player.x < platform.x + platform.width && player.x + player.width > platform.x
        const previousBottom = previousY + player.height
        const currentBottom = player.y + player.height
        const previousTop = previousY
        const currentTop = player.y

        if (horizontalOverlap && previousBottom <= platform.y && currentBottom >= platform.y && player.velocityY >= 0) {
            player.y = platform.y - player.height
            player.velocityY = 0
            player.isGrounded = true
        } else if (horizontalOverlap && previousTop >= platform.y + platform.height && currentTop <= platform.y + platform.height && player.velocityY < 0) {
            player.y = platform.y + platform.height
            player.velocityY = 0
        }
    }
}

function updateGift(gift) {
    const previousY = gift.y
    gift.velocityY += gift.gravity * TICK_RATE
    gift.y += gift.velocityY * TICK_RATE

    for (const platform of PLATFORMS) {
        const horizontalOverlap = gift.x < platform.x + platform.width && gift.x + gift.width > platform.x
        const previousBottom = previousY + gift.height
        const currentBottom = gift.y + gift.height
        if (horizontalOverlap && previousBottom <= platform.y && currentBottom >= platform.y && gift.velocityY >= 0) {
            gift.y = platform.y - gift.height
            gift.velocityY = 0
            gift.isGrounded = true
        }
    }
}

function updateRoom(room) {
    const state = room.state
    if (!state.started || state.winner) return

    state.players.forEach((player, index) => updatePlayer(player, room.inputs[index]))

    if (state.gift.isCatch) {
        state.gift = createGift()
    }
    updateGift(state.gift)

    for (const player of state.players) {
        const gift = state.gift
        const collided = player.x < gift.x + gift.width &&
            player.x + player.width > gift.x &&
            player.y < gift.y + gift.height &&
            player.y + player.height > gift.y

        if (collided && !gift.isCatch) {
            gift.isCatch = true
            player.count += 1
            if (player.count >= TARGET_SCORE) {
                state.winner = player.id
                break
            }
        }
    }
}

const server = http.createServer((request, response) => {
    let pathname
    try {
        pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
    } catch {
        response.writeHead(400).end("Bad request")
        return
    }

    const relativePath = pathname.replace(/^[/\\]+/, "") || "index.html"
    const filePath = path.resolve(ROOT, relativePath)
    if (!filePath.startsWith(`${ROOT}${path.sep}`) && filePath !== ROOT) {
        response.writeHead(403).end("Forbidden")
        return
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            response.writeHead(error.code === "ENOENT" ? 404 : 500).end("Not found")
            return
        }
        const extension = path.extname(filePath)
        const contentTypes = {
            ".css": "text/css; charset=utf-8",
            ".html": "text/html; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".json": "application/json; charset=utf-8"
        }
        response.writeHead(200, { "Content-Type": contentTypes[extension] || "application/octet-stream" })
        response.end(content)
    })
})

const webSocketServer = new WebSocketServer({ noServer: true, maxPayload: 1024 })

server.on("upgrade", (request, socket, head) => {
    if (request.url !== "/multiplayer") {
        socket.destroy()
        return
    }
    webSocketServer.handleUpgrade(request, socket, head, (webSocket) => {
        webSocketServer.emit("connection", webSocket)
    })
})

webSocketServer.on("connection", (socket) => {
    socket.on("message", (message) => handleMessage(socket, message))
    socket.on("close", () => {
        const roomCode = socket.roomCode
        const room = rooms.get(roomCode)
        if (!room) return

        room.clients[socket.playerId - 1] = null
        room.clients.forEach((client) => {
            if (client) send(client, { type: "room-closed", message: "Соперник отключился. Создайте новую комнату для игры." })
        })
        rooms.delete(roomCode)
    })
})

let ticks = 0
setInterval(() => {
    for (const room of rooms.values()) {
        updateRoom(room)
        ticks += 1
        if (ticks % SNAPSHOT_INTERVAL === 0) broadcastState(room)
    }
}, TICK_RATE * 1000)

server.listen(PORT, HOST, () => {
    console.log(`Game server listening on http://${HOST}:${PORT}`)
})
