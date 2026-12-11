
let cart = [];

try {
    const savedCart = localStorage.getItem("andureCart");

    if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
            cart = parsedCart;
        }
    }
} catch (error) {
    console.error("Cart Loading Error:", error);
}
let deliverySettings = null;
let deliveryCharge = 0;

// DELIVERY SETTINGS
async function loadDeliverySettings() {
    const f = window.firebaseFunctions;
    const db = window.firebaseDB;

    try {
        const snap = await f.getDoc(
            f.doc(db, "settings", "delivery")
        );

        if (snap.exists()) {
            deliverySettings = snap.data();
        }
    } catch (error) {
        console.error("Delivery settings error:", error);
    }
}

// DELIVERY CALCULATION
async function calculateDelivery(pin) {
    if (!deliverySettings) {
        throw new Error("Delivery settings not loaded.");
    }

    const nearbyPins = deliverySettings.nearbyPincodes || [];

    if (nearbyPins.includes(pin)) {
        return Number(deliverySettings.nearbyCharge);
    }

    const response = await fetch(
        "https://api.postalpincode.in/pincode/" + pin
    );

    const data = await response.json();

    if (!data[0] || data[0].Status !== "Success") {
        throw new Error("Invalid PIN Code.");
    }

    const state = data[0].PostOffice[0].State;

    if (state.toLowerCase() === "maharashtra") {
        return Number(deliverySettings.maharashtraCharge);
    }

    return Number(deliverySettings.outsideCharge);
}

// PRODUCT TOTAL
function getProductTotal() {
    return cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );
}

// UPDATE DELIVERY SUMMARY
async function updateDeliverySummary() {
    const deliveryBox = document.getElementById("summary-delivery");
    const finalBox = document.getElementById("summary-final");

    if (!deliveryBox || !finalBox) return;

    const pin = document.getElementById("customer-pincode").value.trim();
    const productTotal = getProductTotal();

    if (!pin) {
        deliveryCharge = 0;
        deliveryBox.textContent = "Enter PIN Code";
        finalBox.textContent = productTotal.toLocaleString("en-IN");
        return;
    }

    if (!/^\d{6}$/.test(pin)) {
        deliveryBox.textContent = "Enter valid PIN Code";
        finalBox.textContent = productTotal.toLocaleString("en-IN");
        return;
    }

    deliveryBox.textContent = "Calculating...";

    try {
        deliveryCharge = await calculateDelivery(pin);

        deliveryBox.textContent =
            deliveryCharge.toLocaleString("en-IN");

        finalBox.textContent =
            (productTotal + deliveryCharge).toLocaleString("en-IN");

    } catch (error) {
        deliveryCharge = 0;
        deliveryBox.textContent = "Unable to calculate";
        finalBox.textContent = productTotal.toLocaleString("en-IN");
    }
}

// COD AND UPI SETTINGS
async function loadCodSettings() {
    const f = window.firebaseFunctions;
    const db = window.firebaseDB;

    const codRef = f.doc(db, "settings", "cod");
    const upiRef = f.doc(db, "settings", "upi");

    const codSnap = await f.getDoc(codRef);
    const upiSnap = await f.getDoc(upiRef);

    const codOption = document.getElementById("cod-option");
    const upiOption = document.getElementById("upi-option");
    const paymentSection = document.getElementById("payment-section");
    const paymentMethod = document.getElementById("payment-method");

    const codEnabled =
        codSnap.exists() && codSnap.data().enabled === true;

    const upiEnabled =
        upiSnap.exists() &&
        !!upiSnap.data().upiId;

    if (codOption) {
        codOption.style.display = codEnabled ? "" : "none";
    }

    if (upiOption) {
        upiOption.style.display = upiEnabled ? "" : "none";
    }

    if (paymentSection) {
        paymentSection.style.display =
            codEnabled || upiEnabled ? "block" : "none";
    }

    if (paymentMethod) {
        if (!codEnabled && upiEnabled) {
            paymentMethod.value = "upi";
        } else if (codEnabled) {
            paymentMethod.value = "cod";
        }
    }
}

// PAGE START
document.addEventListener("DOMContentLoaded", async function() {

    await loadDeliverySettings();
    await loadCodSettings();

    const pinInput = document.getElementById("customer-pincode");

    if (pinInput) {
        pinInput.addEventListener("change", updateDeliverySummary);
        pinInput.addEventListener("blur", updateDeliverySummary);
    }

    showCart();
});

// ADD, PLUS, MINUS AND REMOVE CART ITEMS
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

// SHOW CART
function showCart() {
localStorage.setItem("andureCart", JSON.stringify(cart));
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

    const total = getProductTotal();

    count.textContent =
        "Total Items: " + totalItems +
        " | Total: ₹" + total.toLocaleString("en-IN");

    if (summaryItems) {
    summaryItems.textContent =
        "Total Items: " + totalItems;
}

if (summaryTotal) {
    summaryTotal.textContent =
        "Product Total: ₹" + total.toLocaleString("en-IN");
}

    updateDeliverySummary();
}

// SEND ORDER ON WHATSAPP

async function sendOrder() {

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

    let shipping;

    try {
        shipping = await calculateDelivery(customerPincode);
    } catch (error) {
        alert(error.message);
        return;
    }

    const paymentMethod =
        document.getElementById("payment-method")?.value || "cod";

    const total = getProductTotal();
    const finalTotal = total + shipping;

    // UPI PAYMENT STEP
    if (paymentMethod === "upi" &&
        !window.upiPaymentStarted) {

        try {
            const f = window.firebaseFunctions;
            const db = window.firebaseDB;

            const snap = await f.getDoc(
                f.doc(db, "settings", "upi")
            );

            if (!snap.exists() || !snap.data().upiId) {
                alert("UPI ID not found. Please contact us.");
                return;
            }

            const upiId = snap.data().upiId;

            const upiLink =
                "upi://pay?pa=" + encodeURIComponent(upiId) +
                "&pn=" + encodeURIComponent("Andure Frame Art's") +
                "&am=" + finalTotal.toFixed(2) +
                "&cu=INR" +
                "&tn=" + encodeURIComponent("Photo Frame Order");

            window.upiPaymentStarted = true;

            alert(
                "UPI App will open. Complete payment and return here. Then press Order on WhatsApp again."
            );

            window.location.href = upiLink;
            return;

        } catch (error) {
            alert("Unable to open UPI payment. Please try again.");
            return;
        }
    }

    // SAVE ORDER IN FIREBASE

    let orderId;

    try {
        const f = window.firebaseFunctions;
        const db = window.firebaseDB;

        const orderData = {
            customerName: customerName,
            customerPhone: customerPhone,
            customerAddress: customerAddress,
            customerPincode: customerPincode,

            items: cart.map(item => ({
                name: item.name,
                price: Number(item.price),
                quantity: Number(item.quantity),
                subtotal: Number(item.price) * Number(item.quantity)
            })),

            productTotal: total,
            deliveryCharge: shipping,
            finalTotal: finalTotal,

            paymentMethod: paymentMethod,
            paymentStatus: "Pending",
            orderStatus: "New",

            createdAt: f.serverTimestamp()
        };

        const orderRef = await f.addDoc(
            f.collection(db, "orders"),
            orderData
        );

        orderId = orderRef.id;

    } catch (error) {
        console.error("Order Save Error:", error);
        alert("Order could not be saved. Please try again.");
        return;
    }

    const phone = "919067351201";

    const message =
        "Hello Andure Frame Art's!\n\n" +
          "Order ID: " + orderId + "\n\n" +
        "Customer Details:\n" +
        "Name: " + customerName + "\n" +
        "Mobile: " + customerPhone + "\n" +
        "Address: " + customerAddress + "\n" +
        "PIN Code: " + customerPincode + "\n\n" +
        "Payment Method: " + paymentMethod.toUpperCase() + "\n\n" +
        "Order Details:\n" +
        cart.map((item, index) =>
            (index + 1) + ". " + item.name +
            " x " + item.quantity +
            " = ₹" + (item.price * item.quantity)
        ).join("\n") +
        "\n\nProduct Total: ₹" + total +
        "\nDelivery Charges: ₹" + shipping +
        "\nFinal Payable Amount: ₹" + finalTotal +
        (paymentMethod === "upi"
            ? "\nUPI Payment: Please verify payment manually."
            : "");

    const url =
        "https://api.whatsapp.com/send?phone=" +
        phone + "&text=" + encodeURIComponent(message);

    window.upiPaymentStarted = false;
    window.open(url, "_blank");
}
