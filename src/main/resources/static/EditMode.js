import {redrawCanvas, Shape, updateBoard} from "./script.js";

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

let isEditMode = DOM.controls.EditMode === true;

function main() {
    let selectedObject = null;
    let offsetX = 0;
    let offsetY = 0;

    // MOUSE DOWN
    DOM.canvas.addEventListener("mousedown", function(event) {
        if (!DOM.controls.EditMode.checked) return;

        let coords = {
            x: event.offsetX,
            y: event.offsetY
        };

        let index = clickSelectorFunction(coords, board);

        if (index === -1) {
            selectedObject = null;
            return;
        }

        selectedObject = board.drawsList[index];

        offsetX = coords.x - selectedObject.position.x;
        offsetY = coords.y - selectedObject.position.y;

        board.drawsList.splice(index, 1);
        board.drawsList.push(selectedObject);

        redrawCanvas();
    });

    // MOUSE MOVE
    DOM.canvas.addEventListener("mousemove", function(event) {
        if (!selectedObject) return;

        if (!DOM.controls.EditMode.checked) return;

        selectedObject.position.x = event.offsetX - offsetX;
        selectedObject.position.y = event.offsetY - offsetY;

        redrawCanvas();
    });

    // MOUSE UP
    DOM.canvas.addEventListener("mouseup", function() {
        selectedObject = null;
        updateBoard();
    });
}

main();


export function clickSelectorFunction(clickCoordinates, board) {
    for (let i = board.drawsList.length - 1; i >= 0; i--) {
        let drawObject = board.drawsList[i];
        if (CalculateIfSelectedObject(drawObject, clickCoordinates)) {
            return i;
        }
    }

    return -1;
}

function CalculateIfSelectedObject(drawObject, coordinates) {
    if (drawObject instanceof Shape) {
        let drawSize = drawObject.size;
        let drawCoords = drawObject.position;
        if (drawObject.shape === "square" || drawObject.shape === "triangle") {
            let isSelected = coordinates.x >= drawCoords.x && coordinates.x <= drawCoords.x + drawSize &&  coordinates.y >= drawCoords.y && coordinates.y <= drawCoords.y + drawSize;
            return isSelected;
        }
        if (drawObject.shape === "circle" || drawObject.shape === "star") {
            let dx = coordinates.x - drawCoords.x;
            let dy = coordinates.y - drawCoords.y;

            return Math.sqrt(dx * dx + dy * dy) <= drawSize;
        }
    } else {
        if (drawObject.pointsArray == null || drawObject.pointsArray.length === 0) return false;
        let minX = drawObject.pointsArray[0].x;
        let maxX = drawObject.pointsArray[0].x;
        let minY = drawObject.pointsArray[0].y;
        let maxY = drawObject.pointsArray[0].y; // GetLast does not exist

        for (let point of drawObject.pointsArray) {
            if (point.x < minX) minX = point.x;
            if (point.x > maxX) maxX = point.x;

            if (point.y < minY) minY = point.y;
            if (point.y > maxY) maxY = point.y;
        }
        let isSelected = coordinates.x >= minX && coordinates.x <= maxX && coordinates.y >= minY && coordinates.y <= maxY;
        return isSelected;
    }
    return false;
}


// <------ This is to calculate the whole Array Point for FreeDraw -------- >
function calculateDeltaOfArrayPoints(arrayPoints, mouseDelta) {
    let newCalculatedArrayPoints = [];
    for (let i = 0; i < arrayPoints.length; i++) {
        let newPoint = { x: (arrayPoints[i].x + mouseDelta.offsetX), y: (arrayPoints[i].y + mouseDelta.offsetY)}
        newCalculatedArrayPoints.push(newPoint);
    }
    return newCalculatedArrayPoints;
}























