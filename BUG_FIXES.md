# Bug Fixes Documentation



## 1. Database Initialization
- **Bug**: `SqliteError: no such table: users`
- **Cause**: The project was started without initializing the SQLite database.
- **Fix**: Run `npm run init-db` to create the `database.sqlite` file and populate it with initial tables and data.

## 2. SQLite Incompatibility: `NOW()`
- **Bug**: `SqliteError: no such function: NOW`
- **Cause**: The code used the MySQL-specific `NOW()` function, which does not exist in SQLite.
- **Fix**: Replaced all instances of `NOW()` with `CURRENT_TIMESTAMP` in `backend/routes/checkin.js` and `backend/routes/dashboard.js`.

## 3. SQL Query Syntax: Double vs Single Quotes
- **Bug**: `SqliteError: no such column: "checked_in"` / `"checked_out"`
- **Cause**: In SQLite, double quotes (`"`) are used for identifiers (column names), while single quotes (`'`) are used for string literals. The code was using double quotes for status strings.
- **Fix**: Replaced double quotes with single quotes for all string literals in SQL queries (e.g., `status = 'checked_in'`).

## 4. Column Name Mismatch
- **Bug**: `SqliteError: table checkins has no column named lat`
- **Cause**: The database schema used `latitude` and `longitude`, but the `INSERT` query in `checkin.js` used `lat` and `lng`.
- **Fix**: Updated the `INSERT` query in `backend/routes/checkin.js` to use correct column names: `latitude` and `longitude`.

## 5. Frontend Crash: Optional Chaining
- **Bug**: App crash (white screen) on History page load.
- **Cause**: Attempting to call `.reduce()` on the `checkins` state while it was still `null` during initial fetch.
- **Fix**: Added the optional chaining operator (`?.`) to the state access: `checkins?.reduce(...)`.

## 6. Frontend Calculation: Date Parsing (`NaN`)
- **Bug**: "Total Hours Worked" showing as `NaN` or `0.0` in the History page.
- **Cause**: SQLite date format (`YYYY-MM-DD HH:MM:SS`) is not natively parsed correctly by JavaScript's `new Date()` across all browsers.
- **Fix**: Created a `parseDate` helper function in `History.jsx` to convert the string to ISO format (`T` instead of space) before parsing.

## 7. Authentication: Missing `await`
- **Bug**: Login failing due to incorrect password verification.
- **Cause**: `bcrypt.compare()` is an asynchronous function, but it was being used without `await`.
- **Fix**: Added `await` to the `bcrypt.compare()` call in `backend/routes/auth.js`.
