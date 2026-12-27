import { resetCount } from "./counts.js"
import gameLoop from "./game.js"
import { isOnline, requestRestart } from "./network.js"
import { resetPlsyers } from "./player.js"
import { resetGift } from "./gift.js"

const modal = document.querySelector(".result-modal")
const closeBtn = modal.querySelector(".result-modal__new-game-button")
const result = modal.querySelector(".result-modal__result")

modal.hidden

export function isModalOpen() {
    return !modal.hidden
}

export function openModal(player) {
    modal.hidden = false
    closeBtn.disabled = false
    result.textContent = `The ${player.id === 1 ? "blue" : "red"} player won`
}

export function closeModal() {
    modal.hidden = true
    closeBtn.disabled = false
}

closeBtn.addEventListener("click", () => {
    if (isOnline()) {
        closeBtn.disabled = true
        result.textContent = "Waiting for restart..."
        requestRestart()
        return
    }

    resetCount()
    resetPlsyers()
    resetGift()
    closeModal()
    requestAnimationFrame(gameLoop)
})