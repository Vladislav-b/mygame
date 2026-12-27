function checkPlatformsCollision(player, platforms, deltaTime) {
    player.isGrounded = false

    for (const platform of platforms) {
        const horizontalOverlap = 
            player.x < platform.x + platform.width &&
            player.x + player.width > platform.x

        const previousBottom = player.y + player.height - player.velocityY * deltaTime
        const currentBottom = player.y + player.height

        const landed = 
            previousBottom <= platform.y + 1 &&
            currentBottom >= platform.y

        const previousTop = player.y - player.velocityY * deltaTime
        const currentTop = player.y

        const hitHead = 
            previousTop >= platform.y + platform.height &&
            currentTop <= platform.y + platform.height

        if (horizontalOverlap && landed && player.velocityY >= 0) {
            player.y = platform.y - player.height
            player.velocityY = 0

            player.isGrounded = true
        } else if (horizontalOverlap && hitHead && player.velocityY < 0) {
            player.y = platform.y + platform.height
            player.velocityY = 0
        }
    }
}

function canMoveHorizontally(player, nextX, platform) {
    const horizontalOverlap =
        nextX < platform.x + platform.width &&
        nextX + player.width > platform.x  

    const verticalOverlap =
        player.y < platform.y + platform.height &&
        player.y + player.height > platform.y
    
    return !(horizontalOverlap && verticalOverlap)
}

function checkGiftCollision(player, gift) {
    if (gift.isCatch) {
        return
    }

    const isCollided =
        player.x < gift.x + gift.width &&
        player.x + player.width > gift.x &&
        player.y < gift.y + gift.height &&
        player.y + player.height > gift.y
    
    if (isCollided) {
        gift.isCatch = true
        player.count += 1
    }
}

export { canMoveHorizontally, checkPlatformsCollision, checkGiftCollision }