const selectionMode = {
    center: true,
    insertIcon: false,
    edges: true,
    roundEdges: false
};
let boardSizeX = document.querySelector('#boardSizeX');
let boardSizeY = document.querySelector('#boardSizeY');
let boardContainer = document.querySelector("#board-container");
let selectedIcon = null;
let boardCells = [];

const toolbox = document.querySelector('#toolbox');
const revealToolbarButton = document.querySelector('#revealToolbarButton');
const iconSelectionContainer = document.querySelector('#icon-selection-container');
const largeBoardTargetsButton = document.querySelector('#largeBoardTargetsButton');



largeBoardTargetsButton.addEventListener('click', function () {
    const isEnabled = this.getAttribute('aria-pressed') !== 'true';
    boardContainer.classList.toggle('accessibility-mode', isEnabled);
    this.setAttribute('aria-pressed', String(isEnabled));
    if (largeBoardTargetsButton.innerHTML === "Large Board Buttons") {
        largeBoardTargetsButton.innerHTML = "Small Board Buttons";
    } else {
        largeBoardTargetsButton.innerHTML = "Large Board Buttons";
    }
});

const icons = [
	{
        name: 'Happy Face',
		image: './images/happy.png'
    },
    {
        name: 'Angry Face',
		image: './images/evil.webp'
    },
    {
        name: 'Neutral Face',
		image: './images/neutral.png'
    },
    {
        name: 'Treasure Chest',
		image: './images/treasure_chest.png'
    },
    {
        name: 'Shop',
		image: './images/shop.png'
    },
    {
        name: 'Exit Door',
		image: './images/exit.png'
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

revealToolbarButton.addEventListener('click', function () {
    const isExpanded = this.getAttribute('aria-expanded') === 'true';
    toolbox.classList.toggle('is-collapsed', isExpanded);
    this.setAttribute('aria-expanded', String(!isExpanded));
    this.textContent = isExpanded ? 'Reveal' : 'Hide';
});

function renderIcons() {
    iconSelectionContainer.innerHTML = '';
    icons.forEach((icon, index) => {
        let html = `
        <button data-icon-index="${index}" type="button" aria-pressed="false">
            <img class="icon-image" src="${icon.image}" alt="${icon.name}">
        </button>`;
        iconSelectionContainer.innerHTML += html;
    })
}

function createBoardCell(row, column) {
    return {
        row,
        column,
        terrain: 'empty',
        centerActive: false,
        centerIcon: null,
        edges: {
            top: { active: false, rounded: false },
            right: { active: false, rounded: false },
            bottom: { active: false, rounded: false },
            left: { active: false, rounded: false }
        }
    };
}

function renderBoard(columns, rows) {
    boardContainer.style.setProperty('--board-columns', columns);
    boardContainer.style.setProperty('--board-rows', rows);
    const previousCells = new Map(
        boardCells.map(cell => [`${cell.row},${cell.column}`, cell])
    );
    // Keeps previous cells if exist, otherwise build empty cells
    boardCells = Array.from({ length: columns * rows }, (_, index) => {
        const row = Math.floor(index / columns) + 1;
        const column = (index % columns) + 1;
        return previousCells.get(`${row},${column}`) || createBoardCell(row, column);
    });
    
    boardContainer.innerHTML = boardCells.map(cell =>
        `<div class="boardCellObject" data-row="${cell.row}" data-column="${cell.column}">
            <button type="button" class="squareCenter${cell.centerActive ? ' is-active' : ''}" data-side="center" aria-label="Select square center">
                <img class="squareImage" src="${cell.centerIcon ? cell.centerIcon.image : ''}" alt="${cell.centerIcon ? cell.centerIcon.name : ''}"${cell.centerIcon ? '' : ' hidden'}>
            </button>
            ${Object.entries(cell.edges).map(([side, edge]) =>
                `<button type="button" class="squareSide${edge.active ? ' is-active' : ''}${edge.rounded ? ' is-rounded' : ''}" data-side="${side}" aria-label="${side} edge"></button>`
            ).join('')}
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


// Clicking on the Board Cells
boardContainer.addEventListener('click', function (event) {
    const button = event.target.closest('.squareSide, .squareCenter');
    if (!button) return;

    const isCenter = button.dataset.side === 'center';
    if (isCenter && !selectionMode.center) return;
    if (!isCenter && !selectionMode.edges) return;

    const square = button.closest('.boardCellObject');
    const cell = boardCells.find(boardCell =>
        boardCell.row === Number(square.dataset.row) &&
        boardCell.column === Number(square.dataset.column)
    );
    if (!cell) return;

    // Round edge and break from highlighting edge
    if (!isCenter && selectionMode.roundEdges) {
        const edge = cell.edges[button.dataset.side];
        if (!edge) return;
        edge.rounded = !edge.rounded;
        button.classList.toggle('is-rounded', edge.rounded);
        return;
    }
    // Insert icon in center and break from highlighting center
    if (isCenter && selectionMode.insertIcon) {
        cell.centerIcon = selectedIcon;
        button.innerHTML = cell.centerIcon
            ? `<img class="squareImage" src="${cell.centerIcon.image}" alt="${cell.centerIcon.name}">`
            : '<img class="squareImage" alt="" hidden>';
        return;
    }

    if (isCenter) {
        cell.centerActive = !cell.centerActive;
        button.classList.toggle('is-active', cell.centerActive);
    } else {
        const edge = cell.edges[button.dataset.side];
        if (!edge) return;
        edge.active = !edge.active;
        button.classList.toggle('is-active', edge.active);
    }

    // testing log square location and button type
    console.log(square.dataset.row, square.dataset.column, button.dataset.side);
});



function init() {
    renderIcons();
    renderBoard(10, 10);
    boardContainer.classList.toggle(
        'accessibility-mode',
        largeBoardTargetsButton.getAttribute('aria-pressed') === 'true'
    );
}

init();