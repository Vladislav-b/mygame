import gameLoop from "./game.js"
import { startOnline, returnToLocalGame } from "./network.js"

requestAnimationFrame(gameLoop)

const createRoomButton = document.querySelector("#create-room")
const joinRoomForm = document.querySelector("#join-room")
const roomCodeInput = document.querySelector("#room-code")
const localGameButton = document.querySelector("#play-local")
const menuScreen = document.querySelector("#menu-screen")
const joinScreen = document.querySelector("#join-screen")
const gameScreen = document.querySelector("#game-screen")
const gameTitle = document.querySelector("#game-title")

function showScreen(screen) {
    menuScreen.hidden = screen !== menuScreen
    joinScreen.hidden = screen !== joinScreen
    gameScreen.hidden = screen !== gameScreen
}

createRoomButton.addEventListener("click", () => {
    gameTitle.textContent = "Создание комнаты"
    showScreen(gameScreen)
    startOnline("create")
})

document.querySelector("#show-join").addEventListener("click", () => {
    showScreen(joinScreen)
    roomCodeInput.focus()
})

joinRoomForm.addEventListener("submit", (event) => {
    event.preventDefault()
    gameTitle.textContent = "Подключение к комнате"
    showScreen(gameScreen)
    startOnline("join", roomCodeInput.value)
})

localGameButton.addEventListener("click", () => {
    returnToLocalGame()
    gameTitle.textContent = "Локальная игра"
    showScreen(gameScreen)
})

document.querySelector("#join-back").addEventListener("click", () => {
    showScreen(menuScreen)
})

document.querySelector("#menu-back").addEventListener("click", () => {
    returnToLocalGame()
    showScreen(menuScreen)
})