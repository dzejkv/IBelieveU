// Crumb's basket: the code the Week 8 lesson follows.
const BASKET = [
    { name: 'Rye', price: 3.5, qty: 2 },
    { name: 'Spelt', price: 4, qty: 0 },
    { name: 'Croissant', price: 1.5, qty: 3 },
];

// Adds up price × qty, skipping loaves nobody ordered
function basketTotal(items) {
    let total = 0;
    for (let i = 0; i < items.length; i++) {
        if (items[i].qty === 0) continue;
        total += items[i].price * items[i].qty;
    }
    return total;
}

// Delivery is free from €20, €2 from €10, otherwise €4
const deliveryFee = total => {
    if (total >= 20) return 0;
    else if (total >= 10) return 2;
    else return 4;
};

// Throws when a quantity makes no sense; whoever calls it decides what to show
function checkQty(qty) {
    if (!Number.isInteger(qty) || qty < 1 || qty > 12) {
        throw new RangeError('Choose a whole number from 1 to 12');
    }
    return qty;
}

function render() {
    const total = basketTotal(BASKET);
    document.getElementById('total').textContent = `Total: €${total.toFixed(2)}`;
    document.getElementById('fee').textContent = `Delivery: €${deliveryFee(total).toFixed(2)}`;
}

// An event: when the button is clicked, run this function
document.getElementById('add-rye').addEventListener('click', () => {
    BASKET[0].qty++;
    render();
});

document.getElementById('check').addEventListener('click', () => {
    const msg = document.getElementById('qty-msg');
    try {
        checkQty(Number(document.getElementById('qty').value));
        msg.textContent = 'OK';
    } catch (err) {
        msg.textContent = `${err.name}: ${err.message}`;
    }
});

render();
