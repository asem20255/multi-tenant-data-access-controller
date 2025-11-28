const express = require("express");
const session = require("express-session");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static("public"));

// Sessions
app.use(
  session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: true,
  })
);

// Simulated notes storage
const notes = {
  tenantA: ["A1", "A2"],
  tenantB: ["B1", "B2"],
};

// --------------------------
// LOGIN
// --------------------------
app.post("/login", (req, res) => {
  const { tenant } = req.body;

  if (tenant !== "tenantA" && tenant !== "tenantB") {
    return res.status(400).json({ error: "Invalid tenant" });
  }

  req.session.currentTenant = tenant;
  res.json({ message: `Logged in as ${tenant}` });
});

// --------------------------
// SECURE: Get My Notes
// --------------------------
app.get("/myNotes", (req, res) => {
  const tenant = req.session.currentTenant;

  if (!tenant) {
    return res.status(401).json({ error: "Not logged in" });
  }

  res.json({ notes: notes[tenant] });
});

// --------------------------
// SECURE: Add Note
// --------------------------
app.post("/addNote", (req, res) => {
  const tenant = req.session.currentTenant;
  const { note } = req.body;

  if (!tenant) {
    return res.status(401).json({ error: "Not logged in" });
  }

  if (!note || note.trim() === "") {
    return res.status(400).json({ error: "Note cannot be empty" });
  }

  notes[tenant].push(note);
  res.json({ message: "Note added!", notes: notes[tenant] });
});

// --------------------------
// LOGOUT
// --------------------------
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.json({ message: "Logged out" });
});

// --------------------------
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
