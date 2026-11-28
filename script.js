const canvas = document.getElementById("canvas");
const size = document.getElementById("size");
const color = document.getElementById("color");
const image = new Image();
image.src = "images.jpg";

const drawBtn = document.getElementById("draw");
const eraseBtn = document.getElementById("erase");
const clearBtn = document.getElementById("clear-canvas");
const undoBtn = document.getElementById("undo");
const stampBtn = document.getElementById("stamp");


const ctx = canvas.getContext("2d");
ctx.lineCap = "round";
ctx.lineJoin = "round";

const undoStack = [];

function saveCurrState()
{
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}
function undo()
{
    if (undoStack.length === 0) return;
    ctx.putImageData(undoStack.pop(), 0, 0);
}
function stamp(x, y)
{
    if (!image.complete) return;
    if (image.naturalWidth === 0) return;

    const width = Number(size.value) * 4;
    const height = width * (image.naturalHeight / image.naturalWidth);

    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(image, x - width/2, y - height/2, width, height);
}

let mode = "draw";
function setMode(newMode)
{
    mode = newMode;

    drawBtn.classList.toggle("active", mode === "draw");
    eraseBtn.classList.toggle("active", mode === "erase");
    stampBtn.classList.toggle("active", mode === "stamp");
}

function onStart(x, y)
{
    saveCurrState();
    if (mode == "stamp")
    {
        stamp(x, y);
    }
    else
    {
        draw(x, y, x, y);
    }
}
function draw(prevX, prevY, x, y)
{
    if (mode === "stamp") return;
    if (mode === "draw")
    {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = color.value;
    }
    if (mode === "erase")
    {
        ctx.globalCompositeOperation = "destination-out";
    }
    ctx.lineWidth = Number(size.value);
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.stroke();
}

const stateMachine = state(draw, onStart)

setMode("draw");

drawBtn.addEventListener("click", () => setMode("draw"));
eraseBtn.addEventListener("click", () => setMode("erase"));
clearBtn.addEventListener("click", (event) =>
{
    saveCurrState();
    ctx.clearRect(0, 0, canvas.width, canvas.height)
});
stampBtn.addEventListener("click", () => setMode("stamp"));
undoBtn.addEventListener("click", () => undo());


canvas.addEventListener("mousedown", (event) => stateMachine.next(event));
document.addEventListener("mouseup", (event) => stateMachine.next(event));
canvas.addEventListener("mousemove", (event) => stateMachine.next(event));

function state(draw, onStart)
{
    const STATE = {
        IDLE : "idle",
        DRAW : "draw"
    }

    let currentState = STATE.IDLE
    let prevX = 0;
    let prevY = 0;

    return {
        next: (event) =>
        {
            switch (event.type)
            {
                case "mousemove":
                    if (currentState == STATE.DRAW) {
                        draw(prevX, prevY, event.offsetX, event.offsetY);
                        prevX = event.offsetX;
                        prevY = event.offsetY;
                    }
                    break;
                case "mouseup":
                    if (currentState == STATE.DRAW) {
                        currentState = STATE.IDLE;
                    }
                    break;
                case "mousedown":
                    if (currentState == STATE.IDLE) {
                        currentState = STATE.DRAW;
                        prevX = event.offsetX;
                        prevY = event.offsetY;
                        onStart(prevX, prevY);
                    }
                    break;
            }
        }
    }
}


