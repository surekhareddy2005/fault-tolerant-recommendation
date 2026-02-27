const express = require("express");
const app = express();

app.get("/trending", (req, res) => {
  res.json([
    { movieId: 99, title: "Trending Movie 1" }
  ]);
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8083, () => console.log("Trending Service running"));