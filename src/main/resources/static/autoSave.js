console.log("Auto Loading loaded");

let DOM = {
    drawingId: document.getElementById("drawingId")
};

export async function autoSave(board) {
    const id = DOM.drawingId?.textContent.trim();
    if (!id) { console.error("autoSave: drawingId missing"); return; }

    const body = new URLSearchParams();
    body.append("drawingID", id);
    body.append("jsonData", JSON.stringify(board));

    try {
        const response = await fetch("/studio/canvas/save", {
            method: "POST",
            body,
            redirect: "manual"
        });
        console.log("AutoSaved", response.type);
    } catch (e) {
        console.error("AutoSave network error", e);
    }
}

window.autoSave = autoSave;


