import { player1, player2 } from "./player.js"
import { platforms } from "./platforms.js"
import { ctx } from "./canvas.js"
import { gift } from "./gift.js"

const assetRoot = new URL("../assets/Pixel_Top-down_Snow_Town_Tileset_v1.0/PNG/native/", import.meta.url)
const assetPaths = {
    snow: "floors/snow_1.png",
    snowAlt: "floors/snow_2.png",
    snowDrift: "floors/snow_3.png",
    deck: "floors/wood_deck_snowy.png",
    blueVillager: "characters/villager_blue.png",
    redVillager: "characters/villager_red.png",
    gift: "props/gift_blue.png",
    pine: "props/pine_snowy_large.png",
    igloo: "props/igloo.png",
    bench: "props/bench.png",
    lamp: "props/lamp_post.png",
    crystal: "props/ice_crystal.png"
}
const images = Object.fromEntries(Object.entries(assetPaths).map(([name, path]) => {
    const image = new Image()
    image.src = new URL(path, assetRoot)
    image.addEventListener("error", () => {
        console.error(`Failed to load game asset: ${path}`)
    }, { once: true })
    return [name, image]
}))

function drawImage(name, x, y, width, height) {
    const image = images[name]
    if (image.complete && image.naturalWidth > 0) {
        ctx.drawImage(image, x, y, width, height)
    }
}

function drawTiledImage(name, x, y, width, height) {
    const tileSize = 32
    for (let tileY = y; tileY < y + height; tileY += tileSize) {
        for (let tileX = x; tileX < x + width; tileX += tileSize) {
            drawImage(name, tileX, tileY, tileSize, tileSize)
        }
    }
}

export function drawRoom() {
    ctx.imageSmoothingEnabled = false

    const tileSize = 32
    for (let y = 0, row = 0; y < ctx.canvas.height; y += tileSize, row += 1) {
        for (let x = 0, column = 0; x < ctx.canvas.width; x += tileSize, column += 1) {
            const pattern = (column * 7 + row * 11) % 19
            const tile = pattern === 0 ? "snowDrift" : pattern === 4 ? "snowAlt" : "snow"
            drawImage(tile, x, y, tileSize, tileSize)
        }
    }

    drawImage("pine", 16, 160, 64, 64)
    drawImage("pine", 720, 160, 64, 64)
    drawImage("igloo", 368, 48, 64, 64)
    drawImage("bench", 376, 144, 48, 48)
    drawImage("lamp", 16, 352, 32, 48)
    drawImage("lamp", 752, 352, 32, 48)
    drawImage("crystal", 96, 384, 32, 32)
    drawImage("crystal", 672, 384, 32, 32)
}

export function drawPlayers() {
    for (const player of [player1, player2]) {
        const sprite = player.id === 1 ? "blueVillager" : "redVillager"
        const spriteSize = 48
        drawImage(
            sprite,
            player.x + (player.width - spriteSize) / 2,
            player.y,
            spriteSize,
            spriteSize
        )
    }
}

export function drawPlatforms() {
    platforms.forEach((platform) => {
        drawTiledImage("deck", platform.x, platform.y, platform.width, platform.height)
    })
}

export function drawGift() {
    const spriteSize = 32
    drawImage(
        "gift",
        gift.x + (gift.width - spriteSize) / 2,
        gift.y + (gift.height - spriteSize) / 2,
        spriteSize,
        spriteSize
    )
}