import { canv } from "./canvas.js"

function randomNumber(min, max) {
    let num = Math.floor(Math.random() * (max - min + 1)) + min
    return num
}

export const gift = {
    isCatch: false,

    x: randomNumber(0, canv.width - 20),
    y: 0,

    width: 20,
    height: 20,

    color: "#34ebeb",

    velocityY: 0,
    gravity: 1800,
    isGrounded: false
}

export function resetGift() {
    gift.x = randomNumber(0, canv.width - 20)
    gift.y = 0
    gift.velocityY = 0
    gift.isGrounded = false
    gift.isCatch = false
}

export function upDateGift(deltaTime) {
    if (gift.isCatch) {
        gift.x = randomNumber(0, canv.width - 20)
        gift.y = 0
        gift.isCatch = false
    }

    gift.velocityY += gift.gravity * deltaTime
    gift.y += gift.velocityY * deltaTime
}