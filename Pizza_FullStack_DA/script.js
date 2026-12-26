function placeOrder() {
    let pizzaType = document.getElementById("pizzaType").value;
    let quantity = document.getElementById("pizzaQty").value;
    
    const priceMap = { "Margherita": 8, "Pepperoni": 10, "Veggie": 9 };
    let price = priceMap[pizzaType]; // Determine price dynamically

    fetch("http://localhost:5000/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pizzaType, quantity, price })
    })
    .then(response => response.json())
    .then(data => {
        document.getElementById("orderSummary").innerHTML = `<h3>${data.message}</h3>`;
    })
    .catch(error => console.error("❌ Error placing order:", error));
}