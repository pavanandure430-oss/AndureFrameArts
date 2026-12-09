
let cart = [];

document.querySelectorAll(".add-cart").forEach(button => {
    button.addEventListener("click", function() {
        const name = this.dataset.name;
        cart.push(name);
        showCart();
        alert(name + " added to cart!");
    });
});

function showCart() {
    const items = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");

    if (cart.length === 0) {
        items.textContent = "Your Cart Is Empty";
    } else {
        items.innerHTML = cart.map((item, index) =>
            `<p>${index + 1}. ${item}</p>`
        ).join("");
    }

    count.textContent = "Total Items: " + cart.length;
}


function sendOrder() {
    if (cart.length === 0) {
        alert("Please add a product first!");
        return;
    }

    const phone = "919067351201";

    const message =
        "Hello Andure Frame Art's!\nI want to order:\n" +
        cart.map((item, index) =>
            (index + 1) + ". " + item
        ).join("\n");

    const url =
        "https://api.whatsapp.com/send?phone=" +
        phone + "&text=" + encodeURIComponent(message);

    window.open(url, "_blank");
}

