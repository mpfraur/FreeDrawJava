import { autoSave } from "./autoSave.js";
import { loadControlsLocalStorage, saveSettingsLocalStorage, loadDrawingFromPage } from "./modules.js";
window.autoSave = autoSave;

const controls = {
    sizeOfShape: document.getElementById("sizeOfShape"),
    color: document.getElementById("color"),
    isFilledToggle: document.getElementById("isFilledToggle"),
    strokeValue: document.getElementById("strokeValue"),
    shapeOption: document.getElementById("shapeOption"),
    Board: document.getElementById("Board"),
    FreeDrawMode: document.getElementById("IsFreeDrawMode"),
    EditMode: document.getElementById("EditMode")
};

let DOM = {
    canvas: document.getElementById("canvas"),
    controls: controls,
    historyBox: document.getElementById("history")
};

export let ctx = DOM.canvas ? DOM.canvas.getContext("2d") : null;

if (DOM.controls.FreeDrawMode) {
    DOM.controls.FreeDrawMode.addEventListener("change", function () {
        const on = this.checked;
        DOM.controls.isFilledToggle.disabled = on;
        DOM.controls.shapeOption.disabled = on;
        DOM.controls.sizeOfShape.disabled = on;
    });
}

// only touch settings when the controls actually exist (editor page, not view page)
const hasControls = DOM.controls.sizeOfShape && DOM.controls.color
    && DOM.controls.isFilledToggle && DOM.controls.strokeValue
    && DOM.controls.shapeOption && DOM.controls.FreeDrawMode && DOM.controls.EditMode;

let isEditMode = false;

if (DOM.controls.EditMode) {
    DOM.controls.EditMode.addEventListener("change", function () {
        isEditMode = this.checked;

        DOM.controls.sizeOfShape.disabled = isEditMode;
        DOM.controls.color.disabled = isEditMode;
        DOM.controls.isFilledToggle.disabled = isEditMode;
        DOM.controls.strokeValue.disabled = isEditMode;
        DOM.controls.shapeOption.disabled = isEditMode;
        DOM.controls.FreeDrawMode.disabled = isEditMode;
    });
}

if (hasControls) {
    if (localStorage.getItem("controls") !== null) {
        loadControlsLocalStorage(DOM.controls);
    } else {
        saveSettingsLocalStorage(DOM.controls);
    }
}

// save whenever a control changes
for (const [name, el] of Object.entries(DOM.controls)) {
    if (!el || name === "Board") continue;
    el.addEventListener("change", () => saveSettingsLocalStorage(DOM.controls));
    el.addEventListener("input", () => saveSettingsLocalStorage(DOM.controls));
}

let currentFreeDraw = null;

function getMousePos(event) {
    // event.client was hell so USE Offset
    const scaleX = DOM.canvas.width / DOM.canvas.clientWidth;
    const scaleY = DOM.canvas.height / DOM.canvas.clientHeight;

    return {
        x: Math.round(event.offsetX * scaleX),
        y: Math.round(event.offsetY * scaleY)
    };
}

// code for Freedraw here
if (DOM.canvas) {
    freeDrawMode();

    // code for Shapes here
    DOM.canvas.addEventListener("click", function(event) {
        if (DOM.controls.EditMode?.checked) return;
        if (DOM.controls.FreeDrawMode?.checked) return;

        const mousePosition = getMousePos(event);
        drawShape(mousePosition);
    });
}

function drawShape(mousePosition) {
    console.log({
        shape: DOM.controls.shapeOption.value,
        color: DOM.controls.color.value,
        filled: DOM.controls.isFilledToggle.checked
    });
    let shape = new Shape(
        DOM.controls.shapeOption.value,
        DOM.controls.isFilledToggle.checked,
        DOM.controls.color.value,
        Number(DOM.controls.strokeValue.value),
        mousePosition,
        ctx,
        Number(DOM.controls.sizeOfShape.value)
    );

    let size = Number(DOM.controls.sizeOfShape.value);

    if (shape.shape === "square") {
        shape.drawSquare(size, size, mousePosition);
    } else if (shape.shape === "triangle") {
        shape.drawTriangle(size, mousePosition);
    } else if (shape.shape === "star") {
        shape.drawStar(size, mousePosition);
    } else {
        shape.drawCircle(size, mousePosition);
    }

    board.addDraw(shape);
    updateBoard();
    createInstanceHistory(board);
    console.log("Here is History!!!" + JSON.stringify(history));
    console.log(DOM);
    console.log(DOM.Board);
}

class Board {
    constructor(drawsList) {
        this.drawsList = drawsList;
    }

    addDraw(draw) {
        this.drawsList.push(draw);
    }

    removeLastDraw() {
        return this.drawsList.pop();
    }

    isEmpty() {
        return (this.drawsList.length === 0);
    }

    removeDraw(index) {
        this.drawsList.splice(index, 1);
    }

    setBoard(newListBoard) {
        this.drawsList = newListBoard;
    }
}

export const board = new Board([]);

function createMiniCanvas(drawItem) {
    const miniCanvas = document.createElement("canvas");
    miniCanvas.width = 100;
    miniCanvas.height = 100;
    miniCanvas.className = "bg-white rounded d-block mb-2";

    const miniCtx = miniCanvas.getContext("2d");

    const preview = Object.assign(
        Object.create(Object.getPrototypeOf(drawItem)),
        drawItem
    );

    preview.ctx = miniCtx;
    preview.lineWidth = Math.min(drawItem.lineWidth, 6);

    switch (drawItem.shape) {
        case "square":
            preview.drawSquare(60, 60, { x: 20, y: 20 });
            break;
        case "triangle":
            preview.drawTriangle(60, { x: 20, y: 20 });
            break;
        case "star":
            preview.drawStar(35, { x: 50, y: 50 });
            break;
        case "circle":
            preview.drawCircle(35, { x: 50, y: 50 });
            break;
    }

    return miniCanvas;
}

export function updateBoard() {
    let htmlList = DOM.controls.Board;
    if (!htmlList) return;
    htmlList.innerHTML = "";

    for (let i = 0; i < board.drawsList.length; i++) {
        let drawItem = board.drawsList[i];

        let listItem = document.createElement("li");
        listItem.className = "list-group-item bg-dark text-light border-secondary mb-2 rounded";

        let name = document.createElement("h3");
        let position = document.createElement("p");
        let color = document.createElement("p");
        let deleteButton = document.createElement("button");

        name.className = "h5";
        position.className = "text-secondary";
        color.className = "text-secondary";
        deleteButton.className = "btn btn-danger btn-sm";

        name.textContent = drawItem.shape ? drawItem.shape : "Free Line";
        position.textContent = JSON.stringify(drawItem.position);
        color.textContent = drawItem.color;
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            board.removeDraw(i);
            redrawCanvas();
            updateBoard();
            createInstanceHistory(board);
        });

        if (drawItem.shape) { listItem.appendChild(createMiniCanvas(drawItem)); }
        listItem.appendChild(name);
        listItem.appendChild(position);
        listItem.appendChild(color);
        listItem.appendChild(deleteButton);

        htmlList.appendChild(listItem);
    }
}

export function redrawCanvas() {
    if (!ctx || !DOM.canvas) return;
    ctx.clearRect(0, 0, DOM.canvas.width, DOM.canvas.height);

    for (let draw of board.drawsList) {
        let size = draw.size || 10;

        if (draw instanceof FreeDraw) {
            draw.drawLine(draw.position);
            continue;
        }

        if (draw.shape === "square") {
            draw.drawSquare(size, size, draw.position);
        } else if (draw.shape === "triangle") {
            draw.drawTriangle(size, draw.position);
        } else if (draw.shape === "star") {
            draw.drawStar(size, draw.position);
        } else {
            draw.drawCircle(size, draw.position);
        }
    }
}

document.addEventListener("keydown", function(event) {
    if (!event.ctrlKey && !event.metaKey) return;
    const key = event.key.toLowerCase();

    if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
    } else if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
    }
});

// optional buttons, only used if the page has them
const undoBtn = document.getElementById("undoBtn");
if (undoBtn) undoBtn.addEventListener("click", undo);
const redoBtn = document.getElementById("redoBtn");
if (redoBtn) redoBtn.addEventListener("click", redo);

export class Draw {
    constructor(color, lineWidth, position, ctx) {
        this.color = color;
        this.lineWidth = lineWidth;
        this.position = position;
        this.ctx = ctx;
    }
}

export class Shape extends Draw {
    constructor(shape, isFilled, color, lineWidth, position, ctx, size) {
        super(color, lineWidth, position, ctx);
        this.shape = shape;
        this.isFilled = isFilled;
        this.size = size;
    }

    drawSquare(width, height, position) {
        this.ctx.lineWidth = this.lineWidth;
        this.ctx.fillStyle = this.color;
        this.ctx.strokeStyle = this.color;

        this.ctx.lineCap = "butt";
        this.ctx.lineJoin = "miter";

        if (this.isFilled) {
            this.ctx.fillRect(position.x, position.y, width, height);
        } else {
            this.ctx.strokeRect(position.x, position.y, width, height);
        }
    }

    drawCircle(size, position) {
        this.ctx.lineWidth = this.lineWidth;
        this.ctx.fillStyle = this.color;
        this.ctx.strokeStyle = this.color;

        this.ctx.beginPath();
        this.ctx.arc(position.x, position.y, size, 0, Math.PI * 2);

        if (this.isFilled) {
            this.ctx.fill();
        } else {
            this.ctx.stroke();
        }
    }

    drawTriangle(size, position) {
        this.ctx.lineWidth = this.lineWidth;
        this.ctx.fillStyle = this.color;
        this.ctx.strokeStyle = this.color;

        this.ctx.beginPath();
        this.ctx.moveTo(position.x, position.y);
        this.ctx.lineTo(position.x + size, position.y);
        this.ctx.lineTo(position.x + (size / 2), position.y + size);
        this.ctx.closePath();

        if (this.isFilled) {
            this.ctx.fill();
        } else {
            this.ctx.stroke();
        }
    }

    drawStar(size, position) {
        this.ctx.lineWidth = this.lineWidth;
        this.ctx.fillStyle = this.color;
        this.ctx.strokeStyle = this.color;

        let radius = size;
        let inner_radius = (size / 2);
        let points = 7;
        let angle = -Math.PI / 2 + Math.PI / points;

        this.ctx.beginPath();
        this.ctx.moveTo(position.x, position.y - radius);
        for (let i = 0; i < points * 2; i++) {

            if (i % 2 == 0) {
                this.ctx.lineTo(position.x + inner_radius * Math.cos(angle), position.y + inner_radius * Math.sin(angle));
            } else {
                this.ctx.lineTo(position.x + radius * Math.cos(angle), position.y + radius * Math.sin(angle));
            }

            angle += Math.PI / points;
        }
        this.ctx.closePath();

        if (this.isFilled) {
            this.ctx.fill();
        } else {
            this.ctx.stroke();
        }
    }
}

export class PositionObject {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
}

export class FreeDraw extends Draw {
    constructor(color, lineWidth, position, ctx, isDrawing, pointsArray) {
        super(color, lineWidth, position, ctx);
        this.isDrawing = isDrawing;
        this.pointsArray = pointsArray;
    }

    drawLine(position) {
        this.ctx.lineWidth = this.lineWidth;
        this.ctx.fillStyle = this.color;
        this.ctx.strokeStyle = this.color;

        if (!this.pointsArray || this.pointsArray.length === 0) {
            throw new Error("The points are empty.");
        }

        this.ctx.beginPath();
        this.ctx.moveTo(position.x, position.y);

        for (let i = 0; i < this.pointsArray.length; i++) {
            let currentPoint = this.pointsArray[i];
            this.ctx.lineTo(currentPoint.x, currentPoint.y);
        }

        this.ctx.stroke();
    }
}

function freeDrawMode() {
    let activeLine = null;

    DOM.canvas.addEventListener("mousedown", function (event) {
        if (DOM.controls.EditMode?.checked) return;
        if (!DOM.controls.FreeDrawMode?.checked) return;
        if (event.button !== 0) return;

        const startPoint = getMousePos(event);

        activeLine = new FreeDraw(
            DOM.controls.color.value,
            Number(DOM.controls.strokeValue.value),
            startPoint,
            ctx,
            true,
            [startPoint]
        );
    });

    DOM.canvas.addEventListener("mousemove", function (event) {
        if (DOM.controls.EditMode?.checked) return;
        if (!activeLine || !activeLine.isDrawing) return;

        const p = getMousePos(event);
        const last = activeLine.pointsArray[activeLine.pointsArray.length - 1];

        // Skip duplicate integer coordinates
        if (p.x === last.x && p.y === last.y) return;

        if (activeLine.pointsArray.length === 1) {
            board.addDraw(activeLine);
            updateBoard();
        }

        activeLine.pointsArray.push(p);

        ctx.strokeStyle = activeLine.color;
        ctx.lineWidth = activeLine.lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
    });

    function finishStroke() {
        if (!activeLine) return;
        const wasAdded = activeLine.pointsArray.length > 1;
        activeLine.isDrawing = false;
        activeLine = null;
        if (wasAdded) {
            createInstanceHistory(board);
            updateBoard();
        }
    }

    DOM.canvas.addEventListener("mouseup", finishStroke);
    DOM.canvas.addEventListener("mouseleave", finishStroke);
}

function sendDataToServerViaString(boardInstance) {
    return JSON.stringify(boardInstance.drawsList, (key, value) => {
        if (key === 'ctx') return undefined;
        return value;
    });
}

const inputOcult = document.getElementById('meuInputOcult');
if (inputOcult) {
    inputOcult.value = sendDataToServerViaString(board);
    console.log("HOLA!!!!!!");
    console.log(inputOcult.value);
}

function enviaFormulari() {
    console.log(board.drawsList);
    console.log(board.drawsList.length);
    if (inputOcult) {
        return inputOcult.value = sendDataToServerViaString(board);
    }
}

const sendBoardBtn = document.getElementById("sendBoard");
if (sendBoardBtn) {
    sendBoardBtn.addEventListener("click", function() {
        console.log(board.drawsList);
        console.log(board.drawsList.length);
        enviaFormulari();
    });
}

// -----------------------------------------------------------------------------------------------------------------------------//
//                                              History Section
// -----------------------------------------------------------------------------------------------------------------------------//


let history = [];
let historyIndex = -1; // points at the snapshot that matches what's on screen right now

createInstanceHistory(board);

function cloneBoard(sourceBoard) {
    let snapshot = new Board([]);
    for (let draw of sourceBoard.drawsList) {
        let copy = Object.assign(
            Object.create(Object.getPrototypeOf(draw)),
            draw
        );

        copy.position = { ...draw.position };

        if (draw.pointsArray) {
            copy.pointsArray = draw.pointsArray.map(point => ({ ...point }));
        }

        snapshot.drawsList.push(copy);
    }
    return snapshot;
}

// call this AFTER every change the user makes (draw, delete, finish a stroke)
export function createInstanceHistory(board) {
    // if we undid some steps and then draw something new, the redo steps are gone
    history.splice(historyIndex + 1);
    history.push(cloneBoard(board));
    historyIndex = history.length - 1;
    createHistoryRecordDocument();
}

function restoreSnapshot(index) {
    const snapshot = history[index];
    if (!snapshot) return;

    historyIndex = index;
    board.setBoard(cloneBoard(snapshot).drawsList);
    updateBoard();
    redrawCanvas();
    createHistoryRecordDocument();
}

function undo() {
    if (historyIndex <= 0) return;
    restoreSnapshot(historyIndex - 1);
}

function redo() {
    if (historyIndex >= history.length - 1) return;
    restoreSnapshot(historyIndex + 1);
}

// clicking "Revert" on a snapshot just moves the pointer there (undo/redo still works from it)
function goBackToSnapShotHistory(index) {
    restoreSnapshot(index);
}

// used after loading a saved drawing so "undo" can't wipe it down to an empty canvas
function resetHistory() {
    history = [];
    historyIndex = -1;
    createInstanceHistory(board);
}

export function createHistoryRecordDocument() {
    let historyList = DOM.historyBox;
    if (!historyList) return;
    historyList.innerHTML = "";

    for (let i = 0; i < history.length; i++) {
        let index = i + 1;

        let record = document.createElement("li");
        record.className = "list-group-item bg-dark text-light border-secondary d-flex justify-content-between align-items-center";

        let text = document.createElement("p");
        text.className = "mb-0";
        text.textContent = "Snapshot number: " + index + (i === historyIndex ? "  (current)" : "");

        let revertButton = document.createElement("button");
        revertButton.className = "btn btn-outline-light btn-sm";
        revertButton.textContent = "Revert";

        revertButton.addEventListener("click", function() {
            goBackToSnapShotHistory(i);
        });

        record.appendChild(text);
        record.appendChild(revertButton);
        historyList.appendChild(record);
    }
}

// ------------ Auto save make sure import

if (document.getElementById("drawingId")) {
    setInterval(() => {
        console.log("INTERVAL FIRED");
        autoSave(board.drawsList);
    }, 60000);
}


// --- SYNC

function syncControlStates() {
    const editOn = DOM.controls.EditMode?.checked ?? false;
    const freeDrawOn = DOM.controls.FreeDrawMode?.checked ?? false;

    if (editOn) {
        DOM.controls.FreeDrawMode.checked = false;
    }

    DOM.controls.FreeDrawMode.disabled = editOn;
    DOM.controls.color.disabled = editOn;
    DOM.controls.strokeValue.disabled = editOn;

    const disableShapeControls = editOn || freeDrawOn;
    DOM.controls.sizeOfShape.disabled = disableShapeControls;
    DOM.controls.isFilledToggle.disabled = disableShapeControls;
    DOM.controls.shapeOption.disabled = disableShapeControls;
}

if (DOM.controls.FreeDrawMode) {
    DOM.controls.FreeDrawMode.addEventListener("change", syncControlStates);
}

if (DOM.controls.EditMode) {
    DOM.controls.EditMode.addEventListener("change", function () {
        isEditMode = this.checked;
        if (!this.checked && DOM.controls.eyeDropper) {
            DOM.controls.eyeDropper.checked = false;
        }
        syncControlStates();
    });
}

loadDrawingFromPage();
resetHistory();


window.goBackToSnapShotHistory = goBackToSnapShotHistory;
window.board = board;

























