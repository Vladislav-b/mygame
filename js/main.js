import gameLoop from "./game.js"
import { startOnline, returnToLocalGame } from "./network.js"

requestAnimationFrame(gameLoop)

const createRoomButton = document.querySelector("#create-room")
const joinRoomForm = document.querySelector("#join-room")
const roomCodeInput = document.querySelector("#room-code")
const localGameButton = document.querySelector("#play-local")

createRoomButton.addEventListener("click", () => {
    startOnline("create")
})

joinRoomForm.addEventListener("submit", (event) => {
    event.preventDefault()
    startOnline("join", roomCodeInput.value)
})

localGameButton.addEventListener("click", returnToLocalGame)