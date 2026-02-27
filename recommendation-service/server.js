const express = require("express");
const axios = require("axios");
const CircuitBreaker = require("./circuitbreaker");

const app = express();
app.use(express.json());

const USER_URL = process.env.USER_PROFILE_URL;
const CONTENT_URL = process.env.CONTENT_URL;
const TRENDING_URL = process.env.TRENDING_URL;

const userBreaker = new CircuitBreaker("user-profile");
const contentBreaker = new CircuitBreaker("content");

app.post("/simulate/:service/:behavior", async (req, res) => {

  const { service, behavior } = req.params;

  if (service === "user-profile") {
    await axios.post(`${USER_URL}/simulate/${behavior}`);
  }

  if (service === "content") {
    await axios.post(`${CONTENT_URL}/simulate/${behavior}`);
  }

  res.json({ message: `${service} set to ${behavior}` });
});

app.get("/recommendations/:userId", async (req, res) => {

  try {

    const user = await userBreaker.execute(() =>
      axios.get(`${USER_URL}/profile/${req.params.userId}`, { timeout: 2000 })
    );

    const movies = await contentBreaker.execute(() =>
      axios.get(`${CONTENT_URL}/movies`, { timeout: 2000 })
    );

    return res.status(200).json({
      userPreferences: user.data,
      recommendations: movies.data
    });

  } catch (err) {

    if (userBreaker.state === "OPEN" &&
        contentBreaker.state === "OPEN") {

      const trending = await axios.get(`${TRENDING_URL}/trending`);
      return res.status(200).json({
        message: "Service degraded - showing trending",
        trending: trending.data,
        fallback_triggered_for: "user-profile, content"
      });
    }

    if (userBreaker.state === "OPEN") {

      const movies = await axios.get(`${CONTENT_URL}/movies`);
      return res.status(200).json({
        userPreferences: {
          userId: req.params.userId,
          preferences: ["Comedy", "Family"]
        },
        recommendations: movies.data,
        fallback_triggered_for: "user-profile"
      });
    }

    return res.status(500).json({ message: "Request failed" });
  }
});

app.get("/metrics", (req, res) => {
  res.json({
    userProfile: userBreaker.getMetrics(),
    content: contentBreaker.getMetrics()
  });
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8080, () => console.log("Recommendation Service running"));