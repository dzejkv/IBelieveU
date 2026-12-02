// Crumb's live menu: the code the Week 10 lesson follows.

// Asks the server for the menu file. Returns the names of today's loaves, or a message if that fails.
async function loadMenu(url) {
    try {
        const response = await fetch(url);
        // fetch only fails when no answer comes back; a 404 is still an answer
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const loaves = await response.json();
        return loaves.filter(l => l.available).map(l => l.name);
    } catch (err) {
        return `Menu unavailable (${err.message})`;
    }
}

// A pretend oven: after ms milliseconds the loaf is ready, or the oven fails
function bake(name, ms, ok = true) {
    return new Promise((resolve, reject) => {
        setTimeout(() => (ok ? resolve(name) : reject(new Error(`${name}: oven too cold`))), ms);
    });
}

// Three ovens started at the same moment
const ovens = () => [bake('rye', 300), bake('spelt', 100, false), bake('croissant', 200)];

async function showMenu() {
    const status = document.getElementById('status');
    const result = await loadMenu('data/menu.json');
    if (typeof result === 'string') {
        status.textContent = result;
        return;
    }
    status.textContent = `${result.length} loaves today`;
    for (const name of result) {
        const li = document.createElement('li');
        li.textContent = name;
        document.getElementById('loaves').appendChild(li);
    }
}

showMenu();
