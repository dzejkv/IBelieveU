// Drag and drop: three events, three small jobs.
const tray = document.getElementById('tray');

document.querySelectorAll('#shelf li').forEach(li => {
    li.addEventListener('dragstart', function (ev) {
        ev.dataTransfer.setData('text', ev.target.id);   // remember WHICH loaf
    });
});

// Without preventDefault the browser refuses the drop
tray.addEventListener('dragover', function (ev) {
    ev.preventDefault();
});

tray.addEventListener('drop', function (ev) {
    ev.preventDefault();
    const id = ev.dataTransfer.getData('text');
    tray.appendChild(document.getElementById(id));       // moves it, doesn't copy it
});

// Web Storage keeps text only: a number comes back as a string
function countVisit() {
    const count = Number(localStorage.getItem('visits')) || 0;
    localStorage.setItem('visits', count + 1);
    return localStorage.getItem('visits');
}

document.getElementById('visits').textContent = 'Visits on this device: ' + countVisit();
