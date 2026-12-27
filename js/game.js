import { player1, player2, resetPlsyers } from "./player.js"
import updatePlayers from "./player.js"
import { drawPlayers, drawPlatforms, drawGift } from "./renderer.js"
import { checkPlatformsCollision, checkGiftCollision } from "./collision.js"
import { canv, ctx } from "./canvas.js"
import { platforms } from "./platforms.js"
import { gift, resetGift, upDateGift } from "./gift.js"
import { renderCounts } from "./counts.js"
import { openModal, isModalOpen, closeModal } from "./modal.js"
import { isOnline, sendInput, getOnlineState } from "./network.js"

let lastTime = 0

export default function gameLoop(timestamp) {
    if (isOnline()) {
        sendInput()

        const onlineState = getOnlineState()
        if (onlineState?.winner) {
            if (!isModalOpen()) {
                openModal(onlineState.players[onlineState.winner - 1])
            }
        } else if (isModalOpen()) {
            closeModal()
        }

        ctx.fillStyle = "#fdc602"
        ctx.fillRect(0, 0, canv.width, canv.height)
        drawPlatforms()
        drawPlayers()
        drawGift()
        renderCounts()
        requestAnimationFrame(gameLoop)
        return
    }

    if (player1.count === 50) {
        openModal(player1)
        resetPlsyers()
        resetGift()
        return
    } else if (player2.count === 50) {
        resetPlsyers()
        openModal(player2)
        resetGift()
        return
    }

    let deltaTime = (timestamp - lastTime) / 1000
    lastTime = timestamp

    deltaTime = Math.min(deltaTime, 0.05)

    ctx.fillStyle = "#fdc602"
    ctx.fillRect(0, 0, canv.width, canv.height)

    drawPlatforms()

    updatePlayers(deltaTime)
    checkPlatformsCollision(player1, platforms, deltaTime)
    checkPlatformsCollision(player2, platforms, deltaTime)
    drawPlayers()

    upDateGift(deltaTime)
    checkPlatformsCollision(gift, platforms, deltaTime)
    checkGiftCollision(player1, gift)
    checkGiftCollision(player2, gift)
    drawGift()

    renderCounts()
    
    requestAnimationFrame(gameLoop)
}