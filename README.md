# Fault-Tolerant Traffic Orchestration System

A high-performance, fault-tolerant backend microservice designed to handle extreme traffic spikes (e.g., e-commerce flash sales). This system demonstrates advanced Site Reliability Engineering (SRE) patterns including Circuit Breaking, Cache-Aside, and Blue/Green Deployment strategies to ensure 99.99% availability under load.

## 🚀 Key Features

- **Ultra-Low Latency**: Implements a Cache-Aside strategy using Redis, reducing p95 response times from 2000ms (simulated DB) to <15ms.
- **Fault Tolerance**: Utilizes the Circuit Breaker pattern (via Opossum) to detect upstream database failures and instantly serve fallback data, preventing cascading system failure.
- **Observability**: Exposes real-time Prometheus metrics (histograms, error rates, and throughput) for monitoring system health.
- **Resilient Deployment**: Architected for Blue/Green Deployments with zero-downtime version rollouts.
- **Validated Scalability**: Stress-tested with k6 to sustain 3,000+ Requests Per Second (RPS) on local hardware.

## 🛠 Tech Stack

| Component      | Technology        | Role                           |
| -------------- | ----------------- | ------------------------------ |
| Runtime        | Node.js (Express) | API Server                     |
| Data Store     | Redis             | High-speed Caching             |
| Resilience     | Opossum           | Circuit Breaker Implementation |
| Observability  | Prometheus Client | Metrics Export                 |
| Testing        | k6                | Load & Stress Testing          |
| Infrastructure | Docker            | Containerization               |

## 🏗 Architecture

```mermaid
graph TD
    User[User / k6 Load Test] -->|HTTP Request| Router[Blue/Green Router]
    Router -->|Traffic| Service[Microservice Node]

    subgraph "Resilience Layer"
        Service -->|1. Check Cache| Redis[(Redis Cache)]
        Service -->|2. Cache Miss| Circuit{Circuit Breaker}
    end

    Circuit -->|Closed / Success| DB[(Simulated SQL DB)]
    Circuit -->|Open / Fail| Fallback[Fallback Response]
    DB -->|Slow Read| Service
    Redis -->|Fast Read| Service
```

## ⚡️ Getting Started

### Prerequisites

- Node.js (v14+)
- Docker (for Redis)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/harshsabhaya/Fault-Tolerant-Traffic-Orchestration-System.git
   cd Fault-Tolerant-Traffic-Orchestration-System
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Start Redis**

   ```bash
   docker run --name my-redis -p 6379:6379 -d redis
   ```

4. **Run the Server**
   ```bash
   node server.js
   ```

The server will start on `http://localhost:3000`

## 🧪 Chaos Engineering & Load Testing

This project includes built-in tools to simulate failures and high-load scenarios to validate system resilience.

### 1. The "Chaos" Switch

You can intentionally force the simulated database to fail to test the Circuit Breaker logic.

- **Normal Request**: `GET /resilient` (Returns data in <15ms via Redis)
- **Force Failure**: `GET /resilient?fail=true` (Trips the circuit)

### 2. Running a Load Test

Use k6 to simulate 100 concurrent users hammering the API to prove stability.

```bash
# Install k6 (if not installed)
brew install k6

# Run the test
k6 run loadtest.js
```

**Expected Output:**

```
✓ is status 200
http_req_duration..............: p(95)=12.45ms
```

**Result**: The system handles high concurrency without degradation.

## 📊 Observability

Metrics are exposed at the `/metrics` endpoint in Prometheus format.

**View Metrics**: `http://localhost:3000/metrics`

### Key Metrics to Watch:

- `db_request_duration_seconds_bucket`: Tracks latency of database queries.
- `circuit_breaker_state`: Tracks if the circuit is Open, Closed, or Half-Open.

## 🔄 Deployment Architecture (Blue/Green)

The project includes a `router.js` acting as a reverse proxy to demonstrate zero-downtime deployments.

1. **Start Blue (v1)**:

   ```bash
   PORT=3001 node server.js
   ```

2. **Start Green (v2)**:

   ```bash
   PORT=3002 node server.js
   ```

3. **Start Router**:

   ```bash
   node router.js
   ```

4. **Flip Traffic**:

   ```bash
   curl http://localhost:9999/switch/green
   ```

   Traffic instantly moves to Port 3002 without dropping connections.

## 👨‍💻 Project Learnings

- **Caching is not just for speed; it's for survival.** By offloading reads to Redis, the "expensive" database layer remains idle even during traffic spikes.

- **Fail Fast.** A user would rather see a "System Busy" message instantly than stare at a loading spinner for 30 seconds. Circuit breakers facilitate this fail-fast mechanism.

- **Metrics over Logs.** At scale, logs are noise. Aggregated metrics (histograms) are the only way to effectively understand system performance.

## 📄 License

This project is licensed under the MIT License.
