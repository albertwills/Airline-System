# Nelo Flies | Premium Airline Booking System

Welcome to the **Nelo Flies** repository. This is a Django-based airline booking and flight management application designed to handle flight schedules, passenger bookings, interactive seat assignments, and automatic boarding pass generation.

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Python 3 installed. You will need Django to run this application:
```bash
pip install django
```

### 2. Database Initialization
This application uses SQLite. To create your database and apply all schema changes (including `Airport`, `Flight`, `Passenger`, and `SeatAllocation` models):
```bash
python manage.py makemigrations flights
python manage.py migrate
```

### 3. Creating a Superuser (Admin Dashboard)
To manage flights, airports, and bookings via Django's built-in administration panel, create an admin account:
```bash
python manage.py createsuperuser
```
Follow the prompts to configure a username, email, and password.

### 4. Running the Server
Launch the development server:
```bash
python manage.py runserver
```
The server will start at [http://127.0.0.1:8000/](http://127.0.0.1:8000/). The user interface is accessible at [http://127.0.0.1:8000/flights/](http://127.0.0.1:8000/flights/).

---

## 📁 Repository Structure

* **`airline/`**: Main Django configuration directory containing:
  * `settings.py`: Core application settings, configured with local host allowed domains (`testserver`, `localhost`).
  * `urls.py`: Root URL routing configuration.
* **`flights/`**: Core flight booking app directory:
  * `models.py`: Defines data schemas:
    * `Airport`: Stores `code` (e.g., JFK) and `city`.
    * `Flight`: Tracks flight metadata (duration, departures, prices, and seat capacities).
    * `Passenger`: Linked to flights.
    * `SeatAllocation`: Custom join-table mapping a passenger to a unique seat code on a specific flight.
  * `views.py` & `urls.py`: App routing and controller logic (e.g., flight list, seat JSON API, passenger booking, staff creations).
  * `static/flights/`: Includes custom interactive styling (`style.css`) and script handlers (`script.js`).
  * `templates/flights/`: Contains layouts for base structure, main dashboard, and confirmation boarding passes.

---

## 🛠 Collaborator Workflow & Development

If you are developing new features or extending this codebase, please follow these guidelines:

### 1. Modifying Database Models
If you modify or add database models in `flights/models.py`:
1. Generate the migrations:
   ```bash
   python manage.py makemigrations flights
   ```
2. Apply migrations locally:
   ```bash
   python manage.py migrate
   ```
3. Commit both the `models.py` changes and the auto-generated migration file in the `flights/migrations/` directory.

### 2. Adding Custom APIs
If you need to fetch flight statuses or seat layouts:
* Use or extend the JSON endpoint pattern. The existing endpoint `/flights/api/flight/<flight_id>/seats` returns lists of occupied seats for dynamic clientside grids.

### 3. Frontend Guidelines
* Keep layout elements aligned with the glassmorphism, dark-themed styling defined in `flights/static/flights/style.css`.
* Clientside events (e.g., interactive modal overlays, instant flight search filtering) should be handled inside `flights/static/flights/script.js`.
