# Research: Real-Time Location Tracking Architecture

## 1. Technology Comparison

To implement real-time tracking for 10,000+ employees, we evaluated three primary real-time communication approaches:

### A. WebSockets (Bidirectional)
*   **How it works**: Establishes a single, long-lived TCP connection between the client and server. Both parties can send data at any time without the overhead of HTTP headers after the initial handshake.
*   **Pros**: Lowest latency, bidirectional, very efficient for continuous data streams.
*   **Cons**: Requires specialized server-side handling , persistent connections can drain mobile battery if not managed carefully (radio stays active).
*   **When to use**: Highly interactive apps (chat, gaming) or when the server needs to send "commands" back to the device.

### B. Server-Sent Events (SSE) (One-way)
*   **How it works**: A standard HTTP connection that stays open, allowing the server to "push" text data to the client. The client cannot send data back through the same pipe.
*   **Pros**: Uses standard HTTP; automatically handles reconnections; lighter on server resources than WebSockets for high-concurrency read-only streams.
*   **Cons**: Unidirectional; limited to 6 connections per browser (though solved by HTTP/2).
*   **When to use**: Dashboards, news feeds, or status updates where the client primarily consumes data.

### C. Managed Real-Time Services (Ably / Pusher / Firebase)
*   **How it works**: Third-party platforms that manage the WebSocket/SSE infrastructure for you. You send data to their API, and they broadcast it to connected clients.
*   **Pros**: Extreme scalability out of the box; built-in presence (see who is online); saves months of "plumbing" engineering.
*   **Cons**: Monthly subscription costs; vendor lock-in; performance depends on the provider's regional coverage.
*   **When to use**: Small teams needing to scale fast without dedicated DevOps resources.

---

## 2. Recommendation: The "Hybrid Push" Architecture

For this specific constraints (10k employees, limited budget, small team), I recommend a **Hybrid Approach**:

1.  **Mobile to Server**: Use **Optimized HTTP POST** with **Batching**.
2.  **Server to Dashboard**: Use **WebSockets** (via a managed service like **Ably** or **Pusher**).

### Why this choice?
-   **Scale (10,000+ Users)**: A managed service handles the "Thundering Herd" problem of 10,000 simultaneous connections without crashing our internal API server.
-   **Battery Efficiency**: By using standard HTTP POST for the mobile app, we can utilize **OS-level background tasking**. We don't need to keep a WebSocket open on the phone (which keeps the radio awake and drains battery). We simply wake up the radio, send a batch of points, and sleep.
-   **Reliability**: Managed services like Ably have global "Edge" locations. If an employee is on a flaky network, the client SDK handles the retry logic and message ordering automatically.
-   **Cost/Dev Time**: While there is a subscription fee, the cost of a senior DevOps engineer to maintain a high-scale WebSocket cluster (Redis + Socket.io + Nginx) is significantly higher.

---

## 3. Trade-offs

### What we are sacrificing:
-   **Granular Real-Time for Mobile**: By batching (e.g., sending updates every 30s instead of 1s), we aren't getting perfectly smooth "live" animation on the map. It will "jump" slightly every 30 seconds.
-   **Cloud Dependency**: If the third-party service goes down, our dashboard goes blind, even if our own servers are healthy.

### Reconsideration Criteria:
-   We would reconsider if the budget becomes extremely tight. At that point, we might shift to **SSE** for the dashboard to avoid third-party fees, using our own backend to broadcast.
-   If we require <1 second latency for safety-critical missions (e.g., emergency response), we would switch the mobile leg to persistent **WebSockets** despite the battery cost.

---

## 4. High-Level Implementation

### Backend Changes:
-   **Ingestion Route**: A new `POST /location/update` endpoint that validates coordinates and pushes the data into a **Message Queue (Redis)**.
-   **Dispatcher**: A background worker that pulls from Redis and calls the **Ably/Pusher API** to broadcast the update to the relevant manager's channel.

### Frontend/Mobile Changes:
-   **Mobile SDK**: Implement **`react-native-background-geolocation`** (or similar). It handles "Movement Detection"—only capturing GPS if the user is actually moving, which saves massive battery.
-   **Dashboard**: Use the Ably/Pusher client library to subscribe to `manager_[ID]_channel`. When a location message arrives, update the state of a **MapBox or Google Maps** marker.

### Infrastructure:
-   **Managed Pub/Sub**: Ably or Pusher (Free/Startup tier).
-   **Redis Database**: For temporary caching of "last known location" so the dashboard loads instantly even before the next 30s ping arrives.
