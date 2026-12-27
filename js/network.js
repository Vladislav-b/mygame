import { key } from "./input.js"
import { player1, player2, resetPlsyers } from "./player.js"
import { gift, resetGift } from "./gift.js"
import { resetCount } from "./counts.js"

const status = document.querySelector("#connection-status")
const gameTitle = document.querySelector("#game-title")

let socket = null
let online = false
let playerId = null
let roomCode = null
let currentState = null

function setStatus(message) {
    status.textContent = message
}

function updateGameState(state) {
    currentState = state
    const players = [player1, player2]

    state.players.forEach((player, index) => {
        Object.assign(players[index], player)
    })
    Object.assign(gift, state.gift)

    if (state.winner) {
        gameTitle.textContent = "Игра завершена"
        setStatus(`Комната ${roomCode} · победил ${state.winner === 1 ? "синий" : "красный"} игрок`)
    } else if (state.started) {
        gameTitle.textContent = `Комната ${roomCode}`
        setStatus(`Комната ${roomCode} · вы ${playerId === 1 ? "синий игрок (стрелки)" : "красный игрок (WASD)"}`)
    } else {
        gameTitle.textContent = `Комната ${roomCode}`
        setStatus(`Комната ${roomCode} · ожидание второго игрока`)
    }
}

export function startOnline(action, code = "") {
    if (window.location.protocol === "file:") {
        setStatus("Для онлайн-игры запустите сервер командой npm start и откройте http://localhost:3000.")
        return
    }

    if (socket) {
        socket.close()
    }

    online = false
    playerId = null
    roomCode = null
    currentState = null
    setStatus("Подключение к серверу...")

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    socket = new WebSocket(`${protocol}//${window.location.host}/multiplayer`)

    socket.addEventListener("open", () => {
        socket.send(JSON.stringify(
            action === "create"
                ? { type: "create" }
                : { type: "join", roomCode: code.trim().toUpperCase() }
        ))
    }, { once: true })

    socket.addEventListener("message", (event) => {
        let message
        try {
            message = JSON.parse(event.data)
        } catch {
            setStatus("Сервер прислал некорректный ответ.")
            return
        }

        if (message.type === "room") {
            online = true
            playerId = message.playerId
            roomCode = message.roomCode
            setStatus(`Комната ${roomCode} · ожидание второго игрока`)
        } else if (message.type === "state") {
            updateGameState(message.state)
        } else if (message.type === "error") {
            setStatus(message.message)
            socket.close()
        } else if (message.type === "room-closed") {
            online = false
            currentState = null
            setStatus(message.message)
            socket.close()
        }
    })

    socket.addEventListener("error", () => {
        setStatus("Не удалось подключиться. Проверьте, запущен ли игровой сервер.")
    })

    socket.addEventListener("close", () => {
        if (online) {
            online = false
            currentState = null
            setStatus("Соединение с комнатой потеряно. Можно продолжить локально.")
        }
    })
}

export function returnToLocalGame() {
    online = false
    playerId = null
    roomCode = null
    currentState = null
    if (socket) {
        socket.close()
        socket = null
    }

    Object.keys(key).forEach((name) => {
        key[name] = false
    })
    resetCount()
    resetPlsyers()
    resetGift()
    setStatus("Локальная игра · стрелки и WASD")
}

export function isOnline() {
    return online
}

export function getOnlineState() {
    return currentState
}

export function sendInput() {
    if (!online || socket?.readyState !== WebSocket.OPEN) {
        return
    }

    const input = playerId === 1
        ? { left: key.left, right: key.right, jump: key.up }
        : { left: key.a, right: key.d, jump: key.w }

    socket.send(JSON.stringify({ type: "input", input }))
}

export function requestRestart() {
    if (online && socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "restart" }))
    }
}
