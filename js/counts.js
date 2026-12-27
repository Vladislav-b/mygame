import { player1, player2 } from "./player.js"

const count1 = document.querySelector("#count1")
const count2 = document.querySelector("#count2")

let lastCount1 = -1
let lastCount2 = -1

export function resetCount() {
    player1.count = 0
    player2.count = 0
}

export function renderCounts() {
    if (lastCount1 !== count1) {
        count1.textContent = player1.count
        lastCount1 = player1.count
    }
    
    if (lastCount2 !== count2) {
        count2.textContent = player2.count
        lastCount2 = player2.count
    }
}