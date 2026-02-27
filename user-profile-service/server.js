const express = require("express");
const app = express();

app.use(express.json());

let behavior = "normal"; 

app.get("/profile/:userId", async (req, res) => {

  if (behavior === "fail") {
    return res.status(500).json({ message: "User service failure" });
  }

  if (behavior === "slow") {
    await new Promise(r => setTimeout(r, 3000));
  }

  res.json({
    userId: req.params.userId,
    preferences: ["Action", "Sci-Fi"]
  });
});

app.post("/simulate/:behavior", (req, res) => {
  behavior = req.params.behavior;
  res.json({ message: `User service set to ${behavior}` });
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8081, () => console.log("User Profile Service running"));