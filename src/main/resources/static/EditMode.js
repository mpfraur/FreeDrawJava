import {
    createHistoryRecordDocument,
    createInstanceHistory,
    FreeDraw,
    redrawCanvas,
    Shape,
    updateBoard
} from "./script.js";

const controls = {
    sizeOfShape: document.getElementById("sizeOfShape"),
    color: document.getElementById("color"),
    isFilledToggle: document.getElementById("isFilledToggle"),
    strokeValue: document.getElementById("strokeValue"),
    shapeOption: document.getElementById("shapeOption"),
    Board: document.getElementById("Board"),
    FreeDrawMode: document.getElementById("IsFreeDrawMode"),

    EditMode: document.getElementById("EditMode"),
    eyeDropper: document.getElementById("eyeDropper")
};

let DOM = {
    canvas: document.getElementById("canvas"),
    controls: controls,
    historyBox: document.getElementById("history")
};

let isEditMode = DOM.controls.EditMode === true;

function main() {
    if (DOM.controls.eyeDropper.checked) return;
    let selectedObject = null;
    let objectsSelected = [];
    let isDragging = false;
    let copyCache = [];
    let offsetX = 0;
    let offsetY = 0;

    // MOUSE DOWN
    // MOUSE DOWN
    let coords = {};

    DOM.canvas.addEventListener("mousedown", function(event) {
        if (DOM.controls.eyeDropper.checked) return; // <---- THIS is to disable edit when copying a color
        if (!DOM.controls.EditMode.checked) return;
        isDragging = true;

        coords = {
            x: event.offsetX,
            y: event.offsetY
        };



        let index = clickSelectorFunction(coords, board);

        if (index === -1) {
            if (!event.shiftKey) {
                objectsSelected = [];
            }
            selectedObject = null;
            return;
        }

        let drawObject = board.drawsList[index];

        if (event.shiftKey) {
            if (!objectsSelected.includes(drawObject)) {
                objectsSelected.push(drawObject);
            }
        } else {
            objectsSelected = [];
            objectsSelected.push(drawObject);
        }

        selectedObject = drawObject;

        offsetX = coords.x - selectedObject.position.x;
        offsetY = coords.y - selectedObject.position.y;

        board.drawsList.splice(index, 1);
        board.drawsList.push(drawObject);

        redrawCanvas();
    });

    // MOUSE MOVE
    DOM.canvas.addEventListener("mousemove", function(event) {
        if (DOM.controls.eyeDropper.checked) return; // <---- THIS is to disable edit when copying a color
        if (!DOM.controls.EditMode.checked) return;
        if (objectsSelected.length === 0) return;
        if (!isDragging) return;

        let calculatedDiff_X = event.offsetX - coords.x;
        let calculatedDiff_Y = event.offsetY - coords.y;

        for (let i = 0; i < objectsSelected.length; i++) {
            let currentObject = objectsSelected[i];

            currentObject.position.x += calculatedDiff_X;
            currentObject.position.y += calculatedDiff_Y;

            if (currentObject instanceof FreeDraw) {
                currentObject.pointsArray = calculateDeltaOfArrayPoints(currentObject.pointsArray, {offsetX: calculatedDiff_X, offsetY: calculatedDiff_Y});
            }
        }

        coords.x = event.offsetX;
        coords.y = event.offsetY;

        redrawCanvas();
    });

    // MOUSE UP
    DOM.canvas.addEventListener("mouseup", function() {
        if (!isDragging) return;                      // always reset, even if edit mode flipped mid-drag
        isDragging = false;
        if (DOM.controls.EditMode.checked && objectsSelected.length > 0) {
            updateBoard();
            createInstanceHistory(board);
        }
        selectedObject = null;
    });

    // REsetter reseets everything
    DOM.controls.EditMode.addEventListener("change", function() {
        if (!this.checked) {
            objectsSelected = [];
            selectedObject = null;
            isDragging = false;
        }
    });

    // copyPaste logic
    document.addEventListener("keydown", function(event) {
        if (!DOM.controls.EditMode.checked) return;
        // copy and Paste
        if (event.ctrlKey && event.key === "c") {
            copyCache = []; // clear out
            for (let i = 0; i < objectsSelected.length; i++) {
                copyCache.push(cloneDraw(objectsSelected[i]));
            }
            console.log("Copied Item")
        } else if (event.ctrlKey && event.key === "v") {
            if (copyCache.length === 0) return;

            let originalPosition = copyCache[0].position;

            let displacement_X = coords.x - originalPosition.x;
            let displacement_Y = coords.y - originalPosition.y;

            for (let i = 0; i < copyCache.length; i++) {
                let drawObject = cloneDraw(copyCache[i]);

                if (drawObject.pointsArray) {
                    drawObject.position.x += displacement_X;
                    drawObject.position.y += displacement_Y;

                    drawObject.pointsArray = calculateDeltaOfArrayPoints(drawObject.pointsArray, { offsetX: displacement_X, offsetY: displacement_Y });
                } else {
                    drawObject.position.x += displacement_X;
                    drawObject.position.y += displacement_Y;
                }
                console.log("Pasted item")
                board.drawsList.push(drawObject);
            }
            createInstanceHistory(board);

        }
        // delete
        if (event.key === "Backspace") {
            if (objectsSelected.length === 0) return;
            if (objectsSelected.length > 0) {
                for (let i = 0; i < objectsSelected.length; i++) {
                    let currentObj = objectsSelected[i];
                    let index = board.drawsList.indexOf(currentObj);
                    if (index !== -1) {
                        board.drawsList.splice(index, 1);
                    }
                }
                createInstanceHistory(board);
            } else {
                let index = board.drawsList.indexOf(selectedObject);
                if (index !== -1) {
                    board.drawsList.splice(index, 1);
                }
            }
            createInstanceHistory(board);
        }
        redrawCanvas();
        updateBoard();
    })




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


function cloneDraw(drawObject) {
    if (drawObject instanceof FreeDraw) {
        let position = {
            x: drawObject.position.x,
            y: drawObject.position.y
        };

        let pointsArray = [];
        for (let i = 0; i < drawObject.pointsArray.length; i++) {
            pointsArray.push({
                x: drawObject.pointsArray[i].x,
                y: drawObject.pointsArray[i].y
            });
        }
        return new FreeDraw(drawObject.color, drawObject.lineWidth, position, drawObject.ctx, drawObject.isDrawing, pointsArray);
    } else {
        let position = {
            x: drawObject.position.x,
            y: drawObject.position.y
        };
        return new Shape(drawObject.shape, drawObject.isFilled, drawObject.color, drawObject.lineWidth, position, drawObject.ctx, drawObject.size);
    }
}























