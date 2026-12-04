const selectionMode = {
    center: true,
    edges: true
};
let roundEdgesEnabled = false;
var boardSizeX = document.querySelector('#boardSizeX');
var boardSizeY = document.querySelector('#boardSizeY');
let boardContainer = document.querySelector("#board-container");
const imageUpload = document.querySelector('#imageUpload');
const preview = document.getElementById('preview');
const removeImageButton = document.querySelector('#removeButton');
let imageUrl = null;

document.querySelector('#roundEdgesButton').addEventListener('click', function () {
    roundEdgesEnabled = !roundEdgesEnabled;
    this.setAttribute('aria-pressed', roundEdgesEnabled);
});

document.querySelector('#centerEnableButton').addEventListener('click', function () {
    selectionMode.center = !selectionMode.center;
    this.setAttribute('aria-pressed', selectionMode.center);
});

document.querySelector('#edgeEnableButton').addEventListener('click', function () {
    selectionMode.edges = !selectionMode.edges;
    this.setAttribute('aria-pressed', selectionMode.edges);
});

function renderBoard(columns, rows) {
    boardContainer.style.setProperty('--board-columns', columns);
    boardContainer.style.setProperty('--board-rows', rows);
    const cells = Array.from({ length: columns * rows }, (_, index) => ({
        row: Math.floor(index / columns) + 1,
        column: (index % columns) + 1,
        terrain: 'empty'
    }));
    boardContainer.innerHTML = cells.map(cell =>
        `<div class="boardSquare" data-row="${cell.row}" data-column="${cell.column}">
            <button type="button" class="squareCenter" data-side="center" aria-label="Select square center"></button>
            <button class="squareSide" data-side="top" aria-label="Top edge"></button>
            <button class="squareSide" data-side="right" aria-label="Right edge"></button>
            <button class="squareSide" data-side="bottom" aria-label="Bottom edge"></button>
            <button class="squareSide" data-side="left" aria-label="Left edge"></button>
        </div>`
    ).join('');
}

document.querySelector('#setBoardSizeButton').addEventListener('click', function () {
    if (!boardSizeX.reportValidity() || !boardSizeY.reportValidity()) {
        return;
    }
    boardContainer.replaceChildren();
    renderBoard(boardSizeX.valueAsNumber, boardSizeY.valueAsNumber);
});

imageUpload.addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Please choose an image file.');
        this.value = '';
        return;
    }

    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = URL.createObjectURL(file);
    preview.src = imageUrl;
    preview.style.display = 'block';
});

removeImageButton.addEventListener('click', function () {
    boardContainer.style.backgroundImage = '';

    if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
        imageUrl = null;
        preview.src = imageUrl;
    }

    imageUpload.value = '';
});

// Clicking on the Board Squares
boardContainer.addEventListener('click', function (event) {
    const button = event.target.closest('.squareSide, .squareCenter');
    if (!button) return;

    const isCenter = button.dataset.side === 'center';
    if (isCenter && !selectionMode.center) return;
    if (!isCenter && !selectionMode.edges) return;

    if (!isCenter && roundEdgesEnabled) {
        button.classList.toggle('is-rounded');
        return;
    }

    button.classList.toggle('is-active');

    const square = button.closest('.boardSquare');
    // testing log square location and button type
    console.log(square.dataset.row, square.dataset.column, button.dataset.side);
});

function init() {
    renderBoard(10, 10);
}

init();

