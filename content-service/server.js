const express = require("express");
const app = express();

app.use(express.json());

let behavior = "normal";

app.get("/movies", async (req, res) => {

  if (behavior === "fail") {
    return res.status(500).json({ message: "Content failure" });
  }

  if (behavior === "slow") {
    await new Promise(r => setTimeout(r, 3000));
  }

  res.json([
    { movieId: 101, title: "Inception", genre: "Sci-Fi" },
    { movieId: 102, title: "The Dark Knight", genre: "Action" }
  ]);
});

app.post("/simulate/:behavior", (req, res) => {
  behavior = req.params.behavior;
  res.json({ message: `Content set to ${behavior}` });
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8082, () => console.log("Content Service running"));