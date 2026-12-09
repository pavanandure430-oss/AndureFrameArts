
let cart = [];

document.addEventListener("click", function(event) {

    const addButton = event.target.closest(".add-cart");

    if (addButton) {
        const name = addButton.dataset.name;
        const price = Number(addButton.dataset.price || 0);

        const existing = cart.find(item =>
            item.name === name && item.price === price
        );

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        showCart();
        alert(name + " added to cart!");
        return;
    }

    const actionButton = event.target.closest("[data-cart-action]");

    if (!actionButton) return;

    const index = Number(actionButton.dataset.index);
    const action = actionButton.dataset.cartAction;

    if (!cart[index]) return;

    if (action === "plus") {
        cart[index].quantity++;
    }

    if (action === "minus") {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    if (action === "remove") {
        cart.splice(index, 1);
    }

    showCart();
});


function showCart() {

    const items = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");
    const summaryItems = document.getElementById("summary-items");
    const summaryTotal = document.getElementById("summary-total");

    if (!items || !count) return;

    items.replaceChildren();

    if (cart.length === 0) {
        items.textContent = "Your Cart Is Empty";
    } else {

        cart.forEach((item, index) => {

            const row = document.createElement("div");

            const name = document.createElement("p");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent =
                "₹" + item.price.toLocaleString("en-IN") +
                " x " + item.quantity;

            const minus = document.createElement("button");
            minus.type = "button";
            minus.textContent = "−";
            minus.dataset.cartAction = "minus";
            minus.dataset.index = index;

            const quantity = document.createElement("span");
            quantity.textContent = " " + item.quantity + " ";

            const plus = document.createElement("button");
            plus.type = "button";
            plus.textContent = "+";
            plus.dataset.cartAction = "plus";
            plus.dataset.index = index;

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "Remove";
            remove.dataset.cartAction = "remove";
            remove.dataset.index = index;

            row.append(name, price, minus, quantity, plus, remove);

            items.appendChild(row);
        });
    }

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    count.textContent =
        "Total Items: " + totalItems +
        " | Total: ₹" + total.toLocaleString("en-IN");

    if (summaryItems) {
        summaryItems.textContent = totalItems;
    }

    if (summaryTotal) {
        summaryTotal.textContent = total.toLocaleString("en-IN");
    }
}


function sendOrder() {

    if (cart.length === 0) {
        alert("Please add a product first!");
        return;
    }

    const customerName =
        document.getElementById("customer-name").value.trim();

    const customerPhone =
        document.getElementById("customer-phone").value.trim();

    const customerAddress =
        document.getElementById("customer-address").value.trim();

    const customerPincode =
        document.getElementById("customer-pincode").value.trim();

    if (!customerName || !customerPhone ||
        !customerAddress || !customerPincode) {
        alert("Please fill all customer details!");
        return;
    }

    if (!/^[6-9]\d{9}$/.test(customerPhone)) {
        alert("Please enter a valid 10-digit mobile number!");
        return;
    }

    if (!/^\d{6}$/.test(customerPincode)) {
        alert("Please enter a valid 6-digit PIN Code!");
        return;
    }

    const phone = "919067351201";

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const message =
        "Hello Andure Frame Art's!\n\n" +
        "Customer Details:\n" +
        "Name: " + customerName + "\n" +
        "Mobile: " + customerPhone + "\n" +
        "Address: " + customerAddress + "\n" +
        "PIN Code: " + customerPincode + "\n\n" +
        "Order Details:\n" +
        cart.map((item, index) =>
            (index + 1) + ". " + item.name +
            " x " + item.quantity +
            " = ₹" + (item.price * item.quantity)
        ).join("\n") +
        "\n\nTotal Amount: ₹" + total;

    const url =
        "https://api.whatsapp.com/send?phone=" +
        phone + "&text=" + encodeURIComponent(message);

    window.open(url, "_blank");
}
