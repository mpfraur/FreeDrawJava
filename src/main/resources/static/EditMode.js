import {Shape} from "./script";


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
    if (DOM.controls.EditMode === true) {
        DOM.controls.sizeOfShape.disable();
        DOM.controls.color.disable();
        DOM.controls.isFilledToggle.disable();
        DOM.controls.shapeOption.disable();
        DOM.controls.FreeDrawMode.disable();
    } else {
        DOM.controls.sizeOfShape.enable();
        DOM.controls.color.enable();
        DOM.controls.isFilledToggle.enable();
        DOM.controls.shapeOption.enable();
        DOM.controls.FreeDrawMode.enable();
    }
}

main();


function clickSelectorFunction(clickCoordinates, canvas, board) {

    for (let i = 0; i < board.drawsList.length; i++) {
        let drawObject = board.drawsList.at(i);

        if (drawObject instanceof Shape) {
            // function to calculate if true
        }
    }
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























