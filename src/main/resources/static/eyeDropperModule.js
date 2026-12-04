import {clickSelectorFunction} from "./EditMode.js";

console.log("etyeDroppe Module loaded")

const controlsPallete = {
    sizeOfShape: document.getElementById("sizeOfShape"),
    color: document.getElementById("color"),
    isFilledToggle: document.getElementById("isFilledToggle"),
    strokeValue: document.getElementById("strokeValue"),
    shapeOption: document.getElementById("shapeOption"),
    Board: document.getElementById("Board"),
    FreeDrawMode: document.getElementById("IsFreeDrawMode"),
    EditMode: document.getElementById("EditMode"),
    pallete: document.getElementById("pallet"),
    eyeDropper: document.getElementById("eyeDropper")
};

let DOM = {
    canvas: document.getElementById("canvas"),
    controls: controlsPallete,
    historyBox: document.getElementById("history")
};


function mainEyeDrop() {

    let selectedDraw = null;
    let PALETTE_COLOR_LIMIT = 10;
    let palette = Array(PALETTE_COLOR_LIMIT).fill("#000000");


    if (palette.length > 10) palette.slice(0, PALETTE_COLOR_LIMIT);

    let coords = {};
    DOM.canvas.addEventListener("click", function(event) {
        if (!DOM.controls.EditMode.checked) return;
        if (!DOM.controls.eyeDropper.checked) return;
        coords = {
            x: event.offsetX,
            y: event.offsetY
        };

        let index = clickSelectorFunction(coords, board);
        if (index === -1) return;
        selectedDraw = board.drawsList.at(index);
        DOM.controls.color.value = selectedDraw.color;
        rotateColorInPaletteFunction(palette, selectedDraw.color);
        createPaletteInHTMLFunction(palette);
    })
    createPaletteInHTMLFunction(palette);
}

mainEyeDrop();


function rotateColorInPaletteFunction(paletteArray, color) {
    paletteArray.pop();
    paletteArray.unshift(color);
}

function createPaletteInHTMLFunction(palette) {
    DOM.controls.pallete.innerHTML = "";
    for (let i = 0; i < palette.length; i++) {
        let color = palette[i];
        let colorButton = document.createElement("button");

        colorButton.type = "button";
        colorButton.style.backgroundColor = color;
        colorButton.style.width = "30px";
        colorButton.style.height = "30px";
        colorButton.title = color;
        colorButton.addEventListener("click", function() {
            DOM.controls.color.value = color;
        });
        DOM.controls.pallete.append(colorButton);
    }
}
