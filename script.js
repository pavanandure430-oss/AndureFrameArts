
let cart = [];

document.addEventListener("click", function(event) {

    const button = event.target.closest(".add-cart");

    if (!button) return;

    const name = button.dataset.name;
    const price = Number(button.dataset.price || 0);

    cart.push({
        name: name,
        price: price
    });

    showCart();

    alert(name + " added to cart!");

});

function showCart() {

    const items = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");

    if (!items || !count) return;

    items.replaceChildren();

    if (cart.length === 0) {

        items.textContent = "Your Cart Is Empty";

    } else {

        cart.forEach((item, index) => {

            const row = document.createElement("p");

            row.textContent =
                (index + 1) + ". " +
                item.name + " - ₹" +
                item.price.toLocaleString("en-IN");

            items.appendChild(row);

        });

    }

    const total = cart.reduce(
        (sum, item) => sum + item.price, 0
    );

    count.textContent =
        "Total Items: " + cart.length +
        " | Total: ₹" + total.toLocaleString("en-IN");

}


function sendOrder() {

    if (cart.length === 0) {
        alert("Please add a product first!");
        return;
    }

    const customerName = document.getElementById("customer-name").value.trim();
    const customerPhone = document.getElementById("customer-phone").value.trim();
    const customerAddress = document.getElementById("customer-address").value.trim();
    const customerPincode = document.getElementById("customer-pincode").value.trim();

    if (!customerName || !customerPhone || !customerAddress || !customerPincode) {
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
        (sum, item) => sum + item.price, 0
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
            (index + 1) + ". " +
            item.name + " - ₹" + item.price
        ).join("\n") +

        "\n\nTotal Amount: ₹" + total;

    const url =
        "https://api.whatsapp.com/send?phone=" +
        phone + "&text=" + encodeURIComponent(message);

    window.open(url, "_blank");
}

