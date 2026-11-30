let DOM = {
    downloadButton: document.getElementById("downloadJson"),

};

DOM.downloadButton.addEventListener("click", function() {
    exportBoard(board);
});

function exportBoard(board) {
    let json = JSON.stringify(board);

    const blob = new Blob([json], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "board.json";

    a.click();

    URL.revokeObjectURL(url);
}