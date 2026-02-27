

#  Fault-Tolerant Recommendation System

## Circuit Breaker Pattern Implementation

##  Project Overview

This project implements a **Fault-Tolerant Movie Recommendation System** using the **Circuit Breaker Pattern**.

The goal is to prevent cascading failures in a distributed microservice architecture by protecting dependent services from overload, timeouts, and repeated failures.

The system is fully containerized using Docker and orchestrated with Docker Compose.

---

#  Architecture

The application consists of **four microservices**:

1. **recommendation-service** → Main entry point (Port 8080)
2. **user-profile-service** → Provides user preferences
3. **content-service** → Provides movie metadata
4. **trending-service** → Final fallback service

```
Client
   ↓
recommendation-service
   ↓
(user-profile-service)  ← Circuit Breaker
(content-service)       ← Circuit Breaker
   ↓
trending-service (final fallback)
```

---

#  Circuit Breaker Pattern

Each dependency (user-profile & content) is wrapped inside a custom Circuit Breaker implementation.

### Circuit Breaker States

* 🟢 **CLOSED** → Normal operation
* 🔴 **OPEN** → Requests fail fast
* 🟡 **HALF_OPEN** → Trial requests to test recovery

### Configuration

| Setting                       | Value                   |
| ----------------------------- | ----------------------- |
| Request Timeout               | 2 seconds               |
| Consecutive Failure Threshold | 5                       |
| Failure Rate Threshold        | 50% of last 10 requests |
| OPEN Duration                 | 30 seconds              |
| HALF_OPEN Trial Requests      | 3                       |

---

#  How It Works

##  Normal Scenario

When all services are healthy:

```
GET /recommendations/123
```

Response:

```json
{
  "userPreferences": {
    "userId": "123",
    "preferences": ["Sci-Fi", "Action"]
  },
  "recommendations": [
    { "movieId": 101, "title": "Inception", "genre": "Sci-Fi" },
    { "movieId": 102, "title": "The Dark Knight", "genre": "Action" }
  ]
}
```

---

##  Partial Degradation (User Profile Fails)

If user-profile-service circuit is OPEN:

* Default preferences are used
* Content-service still provides movies

```json
{
  "userPreferences": {
    "userId": "123",
    "preferences": ["Comedy", "Family"]
  },
  "recommendations": [...],
  "fallback_triggered_for": "user-profile"
}
```

---

##  Full Degradation (Both Fail)

If both circuits are OPEN:

Trending service is used as fallback.

```json
{
  "message": "Service degraded - showing trending",
  "trending": [
    { "movieId": 99, "title": "Trending Movie 1" }
  ],
  "fallback_triggered_for": "user-profile, content"
}
```

---

#  Simulation Endpoints

Used to simulate failures for testing.

### Set Service Behavior

```
POST /simulate/{service}/{behavior}
```

### Service Options

* user-profile
* content

### Behavior Options

* normal
* slow
* fail

### Examples

```
POST /simulate/user-profile/fail
POST /simulate/content/slow
POST /simulate/user-profile/normal
```

---

#  Metrics Endpoint

Monitor circuit breaker state:

```
GET /metrics
```

Example Response:

```json
{
  "userProfile": {
    "state": "OPEN",
    "failureCount": 6,
    "window": [false, false, false, false, false, false]
  },
  "content": {
    "state": "CLOSED",
    "failureCount": 0,
    "window": []
  }
}
```

---

# Health Check

```
GET /health
```

Used by Docker to verify service status.

---

#  Running the Project

## 1️ Clone Repository

```
git clone <your-repo-url>
cd <repo-folder>
```

---

## 2️ Create .env File

Copy from example:

```
cp .env.example .env
```

---

## 3️ Start All Services

```
docker-compose up -d
```

---

## 4️ Verify Containers

```
docker ps
```

All services should be **healthy**.

---

## 5️ Access API

```
http://localhost:8080/recommendations/123
```

---

#  Project Structure

```
.
├── recommendation-service/
├── user-profile-service/
├── content-service/
├── trending-service/
├── docker-compose.yml
├── .env.example
└── README.md
```

---

#  Key Concepts Demonstrated

* Microservices Architecture
* Circuit Breaker Pattern
* Fail-Fast Mechanism
* Graceful Degradation
* Sliding Window Failure Monitoring
* Docker Containerization
* Service Health Checks
* Inter-service Communication

---

#  Why This Project Matters

In distributed systems, a failure in one service can cause cascading failures.

This project demonstrates how to:

* Prevent system-wide outages
* Maintain availability
* Degrade gracefully under failure
* Automatically recover services

This pattern is widely used in:

* Streaming platforms
* E-commerce systems
* Payment gateways
* Banking systems

---

# Author

Built as part of Backend & Distributed Systems learning.

---

