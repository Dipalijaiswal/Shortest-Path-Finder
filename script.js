const rows = 15;
const cols = 25;

const grid = document.getElementById("grid");
const message = document.getElementById("message");

let nodes = [];
let startNode = 0;
let endNode = rows * cols - 1;
let running = false;

// Create grid
function createGrid() {
    grid.innerHTML = "";
    nodes = [];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {

            const id = r * cols + c;

            const node = {
                id,
                row: r,
                col: c,
                wall: false,
                distance: Infinity,
                visited: false,
                previous: null
            };

            nodes.push(node);

            const cell = document.createElement("div");
            cell.className = "node";
            cell.id = `node-${id}`;

            if (id === startNode) {
                cell.classList.add("start");
            }

            if (id === endNode) {
                cell.classList.add("end");
            }

            // Add obstacles
            cell.addEventListener("click", () => {
                if (running || id === startNode || id === endNode) {
                    return;
                }

                node.wall = !node.wall;
                cell.classList.toggle("wall");
            });

            grid.appendChild(cell);
        }
    }
}

// Delay for animation
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Find neighboring nodes
function getNeighbors(node) {
    const neighbors = [];

    const directions = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
    ];

    for (const [dr, dc] of directions) {
        const r = node.row + dr;
        const c = node.col + dc;

        if (r >= 0 && r < rows &&
            c >= 0 && c < cols) {

            neighbors.push(nodes[r * cols + c]);
        }
    }

    return neighbors;
}

// Dijkstra Algorithm
async function dijkstra() {

    nodes.forEach(node => {
        node.distance = Infinity;
        node.visited = false;
        node.previous = null;
    });

    const start = nodes[startNode];
    const end = nodes[endNode];

    start.distance = 0;

    const unvisited = [...nodes];
    const visitedOrder = [];

    while (unvisited.length > 0) {

        // Find node with minimum distance
        unvisited.sort((a, b) =>
            a.distance - b.distance
        );

        const current = unvisited.shift();

        if (current.distance === Infinity) {
            break;
        }

        if (current.wall) {
            continue;
        }

        current.visited = true;
        visitedOrder.push(current);

        if (current.id !== startNode &&
            current.id !== endNode) {

            document
                .getElementById(`node-${current.id}`)
                .classList.add("visited");

            await sleep(15);
        }

        // Destination reached
        if (current.id === endNode) {
            break;
        }

        const neighbors = getNeighbors(current);

        for (const neighbor of neighbors) {

            if (neighbor.visited || neighbor.wall) {
                continue;
            }

            const newDistance = current.distance + 1;

            if (newDistance < neighbor.distance) {
                neighbor.distance = newDistance;
                neighbor.previous = current;
            }
        }
    }

    // Generate shortest path
    const path = [];
    let current = end;

    if (end.distance !== Infinity) {

        while (current !== null) {
            path.unshift(current);
            current = current.previous;
        }

        // Animate shortest path
        for (const node of path) {

            if (node.id !== startNode &&
                node.id !== endNode) {

                document
                    .getElementById(`node-${node.id}`)
                    .classList.add("path");

                await sleep(40);
            }
        }

        message.innerText =
            `Shortest Path Length: ${path.length - 1} steps`;

    } else {
        message.innerText = "No path found!";
    }
}

// Start algorithm
document.getElementById("startBtn")
    .addEventListener("click", async () => {

        if (running) return;

        running = true;
        document.getElementById("startBtn").disabled = true;

        message.innerText = "Finding shortest path...";

        await dijkstra();

        running = false;
        document.getElementById("startBtn").disabled = false;
    });

// Clear visited path
function clearPath() {
    nodes.forEach(node => {
        node.distance = Infinity;
        node.visited = false;
        node.previous = null;

        const cell = document.getElementById(`node-${node.id}`);

        cell.classList.remove("visited", "path");
    });

    message.innerText = "Path cleared. Add obstacles or start again.";
}

// Reset complete grid
document.getElementById("resetBtn")
    .addEventListener("click", () => {

        if (running) return;

        createGrid();
        message.innerText = "Grid reset successfully!";
    });

// Clear only path
document.getElementById("clearBtn")
    .addEventListener("click", () => {

        if (running) return;

        clearPath();
    });

// Initialize
createGrid();
