const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

console.log("FILE STARTED");

/* ===== ROOT ===== */
app.get("/", (req, res) => {
  res.send("Server running");
});

/* ===== DB TEST ===== */
app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ===== CREATE TABLES ===== */
app.get("/create-tables", async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admissions (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        class VARCHAR(20),
        status VARCHAR(20),
        created_at DATE
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS fees (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        amount INT,
        status VARCHAR(20)
      );
    `);

    res.send("Tables created");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ===== ADD ADMISSION ===== */
app.post("/admission", async (req, res) => {
  const { name, class: studentClass } = req.body;

  try {
    await pool.query(
      "INSERT INTO admissions (name, class, status, created_at) VALUES ($1, $2, $3, NOW())",
      [name, studentClass, "Pending"]
    );

    res.json({ message: "Admission saved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ===== GET ADMISSIONS ===== */
app.get("/admissions", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM admissions");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ===== SERVER START ===== */
app.listen(3000, () => {
  console.log("Server started on port 3000");
});
/* ===== ADD FEES ===== */
app.post("/fees", async (req, res) => {
  const { name, amount } = req.body;

  try {
    await pool.query(
      "INSERT INTO fees (name, amount, status) VALUES ($1, $2, $3)",
      [name, amount, "Paid"]
    );

    res.json({ message: "Fees added" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ===== GET FEES ===== */
app.get("/fees", async (req, res) => {
  const result = await pool.query("SELECT * FROM fees");
  res.json(result.rows);
});
/* ===== DASHBOARD ===== */
app.get("/dashboard", async (req, res) => {
  const totalAdmissions = await pool.query("SELECT COUNT(*) FROM admissions");
  const totalFees = await pool.query("SELECT SUM(amount) FROM fees");

  res.json({
    totalAdmissions: totalAdmissions.rows[0].count,
    totalFees: totalFees.rows[0].sum || 0
  });
});
