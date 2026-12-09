const selectionMode = {
    center: true,
    insertIcon: false,
    edges: true,
    roundEdges: false
};

var boardSizeX = document.querySelector('#boardSizeX');
var boardSizeY = document.querySelector('#boardSizeY');
let boardContainer = document.querySelector("#board-container");
let selectedIcon = null;

const icons = [
	{
        name: 'Friendly Face',
		image: './images/happy.png'
    },
    {
        name: 'Treasure Chest',
		image: './images/treasure_chest.jpg'
    }
]

document.querySelector('#centerEnableButton').addEventListener('click', function () {
    selectionMode.center = !selectionMode.center;
    this.setAttribute('aria-pressed', selectionMode.center);
});

document.querySelector('#centerIconsEnableButton').addEventListener('click', function () {
    selectionMode.insertIcon = !selectionMode.insertIcon;
    this.setAttribute('aria-pressed', selectionMode.insertIcon);
});

document.querySelector('#edgeEnableButton').addEventListener('click', function () {
    selectionMode.edges = !selectionMode.edges;
    this.setAttribute('aria-pressed', selectionMode.edges);
});

document.querySelector('#roundEdgesButton').addEventListener('click', function () {
    selectionMode.roundEdges = !selectionMode.roundEdges;
    this.setAttribute('aria-pressed', selectionMode.roundEdges);
});

const iconSelectionContainer = document.querySelector('#icon-selection-container');
iconSelectionContainer.addEventListener('click', function (event) {
    const button = event.target.closest('[data-icon-index]');
    if (!button || !iconSelectionContainer.contains(button)) return;

    const icon = icons[Number(button.dataset.iconIndex)];
    if (!icon) return;

    selectedIcon = selectedIcon === icon ? null : icon;
    iconSelectionContainer.querySelectorAll('[data-icon-index]').forEach(iconButton => {
        const isSelected = icons[Number(iconButton.dataset.iconIndex)] === selectedIcon;
        iconButton.setAttribute('aria-pressed', String(isSelected));
    });
    console.log(selectedIcon);
});

function renderIcons() {
    const iconSelectionContainer = document.querySelector('#icon-selection-container');
    iconSelectionContainer.innerHTML = '';
    icons.forEach((icon, index) => {
        let html = `
        <button data-icon-index="${index}" type="button" aria-pressed="false">
            <img class="icon-image" src="${icon.image}" alt="${icon.name}">
        </button>`;
        iconSelectionContainer.innerHTML += html;
    })
    
}

function renderBoard(columns, rows) {
    boardContainer.style.setProperty('--board-columns', columns);
    boardContainer.style.setProperty('--board-rows', rows);
    const cells = Array.from({ length: columns * rows }, (_, index) => ({
        row: Math.floor(index / columns) + 1,
        column: (index % columns) + 1,
        terrain: 'empty'
    }));
    boardContainer.innerHTML = cells.map(cell =>
        `<div class="boardCellObject" data-row="${cell.row}" data-column="${cell.column}">
            <button type="button" class="squareCenter" data-side="center" aria-label="Select square center">
                <img class="squareImage" alt="" hidden>
            </button>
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


// Clicking on the Board Squares
boardContainer.addEventListener('click', function (event) {
    const button = event.target.closest('.squareSide, .squareCenter');
    if (!button) return;

    const isCenter = button.dataset.side === 'center';
    if (isCenter && !selectionMode.center) return;
    if (!isCenter && !selectionMode.edges) return;

    // Round edge and break from highlighting edge
    if (!isCenter && selectionMode.roundEdges) {
        button.classList.toggle('is-rounded');
        return;
    }
    if (isCenter && selectionMode.insertIcon) {
        if (!selectedIcon) {
            button.innerHTML = `<img class="squareImage" src="" alt="" hidden>`;
            console.log("No icon selected");
            return;
        }
        button.innerHTML = `<img class="squareImage" src="${selectedIcon.image}" alt="${selectedIcon.name}">`;
        console.log("insert icon and return");
        return;
    }

    button.classList.toggle('is-active');

    const square = button.closest('.boardCellObject');
    // testing log square location and button type
    console.log(square.dataset.row, square.dataset.column, button.dataset.side);
});



function init() {
    renderIcons();
    renderBoard(10, 10);
}

init();

