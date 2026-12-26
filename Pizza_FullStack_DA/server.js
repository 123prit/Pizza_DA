const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// MySQL Connection Setup
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "pizza_orders"
});

db.connect(err => {
    if (err) {
        console.error("❌ Database connection failed:", err.message);
        process.exit(1);
    }
    console.log("✅ Connected to MySQL database!");
});

// Route to Place an Order
app.post("/order", (req, res) => {
    const { pizzaType, quantity, price } = req.body;

    if (!pizzaType || !quantity || !price || quantity <= 0 || price <= 0) {
        return res.status(400).send({ error: "Invalid order details" });
    }

    const totalPrice = price * quantity;
    const sql = "INSERT INTO orders (pizzaType, quantity, totalPrice) VALUES (?, ?, ?)";

    db.query(sql, [pizzaType, quantity, totalPrice], (err, result) => {
        if (err) {
            console.error("❌ Error inserting order:", err.message);
            res.status(500).send({ error: "Failed to place order" });
        } else {
            res.status(201).send({ message: "✅ Order placed successfully!", orderId: result.insertId });
        }
    });
});

// Route to Open Power BI File
app.get("/openPowerBI", (req, res) => {
    const powerBIPath = `"C:\\Program Files\\Microsoft Power BI Desktop\\PBIDesktop.exe"`; 
    const filePath = `"C:\\Users\\pritj\\OneDrive\\Desktop\\Pizza\\public\\publishBI.pbix"`; 

    exec(`${powerBIPath} "${filePath}"`, (err) => {
        if (err) {
            console.error("❌ Error opening Power BI file:", err.message);
            res.status(500).send("Failed to open Power BI report.");
        } else {
            res.send("✅ Power BI is opening...");
        }
    });
});

// Route to Download Power BI Report
app.get("/downloadPowerBI", (req, res) => {
    const filePath = path.join(__dirname, "public", "publishBI.pbix");

    if (!fs.existsSync(filePath)) {
        return res.status(404).send({ error: "❌ Power BI report not found" });
    }

    res.setHeader("Content-Disposition", "attachment; filename=PowerBI_Report.pbix");
    res.setHeader("Content-Type", "application/octet-stream");

    res.download(filePath, "PowerBI_Report.pbix", (err) => {
        if (err) {
            console.error("❌ Error downloading Power BI file:", err.message);
            res.status(500).send({ error: "Failed to download Power BI report" });
        }
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});