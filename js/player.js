import { canv } from "./canvas.js"
import { key } from "./input.js"
import { platforms } from "./platforms.js"
import { canMoveHorizontally } from "./collision.js"

export const player1 = {
    id: 1,
    count: 0,

    x: canv.width - 70,
    y: canv.height - 100,

    width: 30,
    height: 60,

    speed: 180,
    color: "#0d55f2",

    velocityY: 0,
    gravity: 1800,
    jumpForce: -600,

    isGrounded: false
}

export const player2 = {
    id: 2,
    count: 0,

    x: 40,
    y: canv.height - 100,

    width: 30,
    height: 60,

    speed: 180,
    color: "#f80735",

    velocityY: 0,
    gravity: 1800,
    jumpForce: -600,

    isGrounded: false
}

export function resetPlsyers() {
    player1.x = canv.width - 70
    player1.y = canv.height - 100
    player1.velocityY = 0
    player1.isGrounded = false

    player2.x = 40
    player2.y = canv.height - 100
    player2.velocityY = 0
    player2.isGrounded = false
}

export default function updatePlayers(deltaTime) {
    if (key.left && player1.x > 0) {
        const nextX = player1.x - player1.speed * deltaTime
        const canMove = platforms.every(platform => {
            return canMoveHorizontally(player1, nextX, platform)
        })

        if (canMove) {
            player1.x = nextX
        }
    }

    if (key.right && player1.x < canv.width - player1.width) {
        const nextX = player1.x + player1.speed * deltaTime
        const canMove = platforms.every(platform => {
            return canMoveHorizontally(player1, nextX, platform)
        })

        if (canMove) {
            player1.x = nextX
        }
    }

    if (key.up && player1.isGrounded && player1.y > 0) {
        player1.velocityY = player1.jumpForce
        player1.isGrounded = false
    }

    player1.velocityY += player1.gravity * deltaTime
    player1.y += player1.velocityY * deltaTime

    if (key.a && player2.x > 0) {
        const nextX = player2.x - player1.speed * deltaTime
        const canMove = platforms.every(platform => {
            return canMoveHorizontally(player2, nextX, platform)
        })

        if (canMove) {
            player2.x = nextX
        }
    }

    if (key.d && player2.x + player2.width < canv.width) {
        const nextX = player2.x + player1.speed * deltaTime
        const canMove = platforms.every(platform => {
            return canMoveHorizontally(player2, nextX, platform)
        })

        if (canMove) {
            player2.x = nextX
        }
    }

    if (key.w && player2.isGrounded && player2.y > 0) {
        player2.velocityY = player2.jumpForce
        player2.isGrounded = false
    }

    player2.velocityY += player2.gravity * deltaTime
    player2.y += player2.velocityY * deltaTime
}