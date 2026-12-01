// Crumb's morning orders: the data the Week 9 lesson works with.
const orders = ['rye', 'spelt', 'rye', 'croissant', 'rye'];

// How many different loaves? A Set keeps each value only once.
function kindsOf(list) {
    return new Set(list);
}

// How many of each? A Map from loaf to count.
function countOrders(list) {
    const count = new Map();
    for (const o of list) count.set(o, (count.get(o) ?? 0) + 1);
    return count;
}

// A new object with the same properties, so changing it leaves the original alone
function copyOrder(order) {
    return { ...order };
}

document.getElementById('kinds').textContent = `${kindsOf(orders).size} different loaves`;
const list = document.getElementById('counts');
for (const [loaf, n] of countOrders(orders)) {
    const li = document.createElement('li');
    li.textContent = `${loaf}: ${n}`;
    list.appendChild(li);
}
