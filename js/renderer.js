import { player1, player2 } from "./player.js"
import { platforms } from "./platforms.js"
import { ctx } from "./canvas.js"
import { gift } from "./gift.js"

export function drawPlayers() {
    ctx.fillStyle = player1.color
    ctx.fillRect(
        player1.x,
        player1.y,
        player1.width,
        player1.height
    )

    ctx.fillStyle = player2.color
    ctx.fillRect(
        player2.x,
        player2.y,
        player2.width,
        player2.height
    )
}

export function drawPlatforms() {
    platforms.forEach((platform) => {
        ctx.fillStyle = "#259238"
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height)
    })
}

export function drawGift() {
    ctx.fillStyle = gift.color
    ctx.fillRect(gift.x, gift.y, gift.width, gift.height)
}