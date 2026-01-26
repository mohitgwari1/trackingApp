# Field Force Tracker: Research & Technical Analysis

# 1. Scalability: Handling 10,000 Simultaneous Check-ins
 ***What breaks first?**: 
       **The Database**: SQLite uses file-level locking. It can only handle one write operation at a time. With 10k simultaneous writes, requests will time out waiting for the lock.
        **The Server**: A single Node.js instance will hit CPU/Memory limits or run out of available file descriptors/sockets.
   **The Fix**:
    1.  **Database Migration**: Move from SQLite to a robust relational database like **PostgreSQL** or **MySQL** which handles high concurrency.
    2.  **Horizontal Scaling**: Deploy multiple instances of the backend behind a **Load Balancer** (like Nginx or AWS ALB).
    3.  **Caching**: Use **Redis** to cache user profiles and client lists to reduce DB read pressure.
    4.  **Queueing**: Use a message broker (RabbitMQ/Redis) to ingest check-ins and process them asynchronously if millisecond persistence isn't required.

### 2. JWT Security Issues & Improvements
   **The Issue**: 
       **Password in Payload**: The current implementation includes the user's password in the JWT payload. JWTs are only *encoded*, not *encrypted*—anyone with the token can see the password.
       **Storage**: Storing tokens in `localStorage` makes them vulnerable to **Cross-Site Scripting (XSS)** attacks.
   **The Improvement**:
    1.  **Clean Payload**: Remove sensitive fields (like password) from the JWT.
    2.  **Secure Cookies**: Store JWTs in **HttpOnly, Secure, and SameSite=Strict** cookies to prevent JavaScript access.
    3.  **Rotation**: Implement short-lived Access Tokens (15m) and long-lived Refresh Tokens (stored in DB) to allow session revocation.

### 3. Implementing Offline Check-in Support
   **Strategy**:
    1.  **Frontend Storage**: Use **IndexedDB** or a Service Worker (PWA) to store a "Sync Queue."
    2.  **Capturing Data**: When the "Check In" button is clicked and the app is offline, save the GPS coordinates, timestamp, and client ID into the local queue.
    3.  **Background Sync**: Use the **Background Sync API** to automatically push the queue to the server once the device regains internet connectivity.
    4.  **Data Conflict Resolution**: The server must validate the client-provided timestamp against current system time to ensure the "offline" visit actually happened in the past and doesn't conflict with other active sessions.

### 4. SQL vs NoSQL Recommendation
   **Differences**: SQL is relational/structured (rows/columns) with strong consistency (ACID). NoSQL is flexible (documents/key-value) and scales horizontally easily.
   **Recommendation: **SQL (PostgreSQL)**.
   **Why?**:
       **Data Integrity**: Check-in data is highly structured. Relational constraints (Foreign Keys) ensure that every check-in belongs to a valid user and client.
       **Query Patterns**: The reporting and history features rely heavily on **JOINs** (connecting check-ins to users and clients). SQL is significantly faster and more expressive for these types of aggregations.
       **Scale**: PostgreSQL can easily handle hundreds of thousands of users before requiring the complex horizontal scaling patterns typically associated with NoSQL.

### 5. Authentication vs Authorization
   **Definitions**:
    *   **Authentication**: Verifying **who** a user is (Identity).
    *   **Authorization**: Verifying **what** a user can do (Permissions).
   **Codebase Implementation**:
    *   **Authentication**: Found in `backend/middleware/auth.js` within the `authenticateToken` function. It checks the validity of the JWT.
    *   **Authorization**: Found in `backend/middleware/auth.js` within the `requireManager` function. It checks if `req.user.role === 'manager'`. It's also used in the frontend `App.jsx` and `Layout.jsx` to hide/show navigation items.

### 6. Race Conditions: Identification & Prevention
   **Definition**: A condition where the system's behavior depends on the sequence or timing of uncontrollable events.
   **Potential Race Condition**: In `backend/routes/checkin.js`, we check if a user has an active check-in (`SELECT * FROM checkins WHERE status = 'checked_in'`) and then insert a new one. If a user clicks the button twice rapidly, two requests could both find "no active check-in" and result in **two simultaneous active check-ins**.
      **Prevention**:
    1.  **Database Constraints**: Add a unique index on `(employee_id, status)` where `status = 'checked_in'`. The database will then reject the second insert.
    2.  **Transactions**: Use database transactions with an isolation level (like `SERIALIZABLE`) to lock the rows during the check-and-insert phase.
    3.  **Frontend State**: Disable the "Check In" button immediately after the first click until the response is received.
