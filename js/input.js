import { isModalOpen } from "./modal.js"

export const key = {
    left: false,
    right: false,

    up: false,
    down: false,

    a: false,
    d:false,

    w: false,
    s: false
}

document.addEventListener("keydown", (e) => {
    if (isModalOpen()) return

    if (e.key === "ArrowLeft") {
        e.preventDefault()
        key.left = true
    }

    if (e.key === "ArrowRight") {
        e.preventDefault()
        key.right = true
    }

    if (e.key === "ArrowUp") {
        e.preventDefault()
        key.up = true
    }

    if (e.key === "a" || e.key === "A" || e.key === "ф" || e.key === "Ф") {
        key.a = true
    }

    if (e.key === "d" || e.key == "D" || e.key === "в" || e.key === "В") {
        key.d = true
    }

    if (e.key === "w" || e.key === "W" || e.key === "ц" || e.key === "Ц") {
        key.w = true
    }
})

document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") {
        e.preventDefault()
        key.left = false
    }

    if (e.key === "ArrowRight") {
        e.preventDefault()
        key.right = false
    }

    if (e.key === "ArrowUp") {
        e.preventDefault()
        key.up = false
    }

    if (e.key === "a" || e.key === "A" || e.key === "ф" || e.key === "Ф") {
        key.a = false
    }

    if (e.key === "d" || e.key == "D" || e.key === "в" || e.key === "В") {
        key.d = false
    }

    if (e.key === "w" || e.key === "W" || e.key === "ц" || e.key === "Ц") {
        key.w = false
    }
})

window.addEventListener("blur", () => {
    Object.keys(key).forEach((name) => {
        key[name] = false
    })
})

