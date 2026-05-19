// Nelo Flies - Interactive Javascript Logic

document.addEventListener("DOMContentLoaded", () => {
    // Tab Navigation
    const navLinks = document.querySelectorAll(".nav-link");
    const tabPanels = document.querySelectorAll(".tab-panel");

    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const targetTab = link.getAttribute("data-tab");

            // Update nav active state
            navLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");

            // Update tab display
            tabPanels.forEach(panel => {
                panel.classList.remove("active");
                if (panel.id === targetTab) {
                    panel.classList.add("active");
                }
            });
        });
    });

    // Client-side Flight Filter
    const searchForm = document.getElementById("search-form");
    if (searchForm) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const originVal = document.getElementById("search-origin").value.toLowerCase();
            const destVal = document.getElementById("search-dest").value.toLowerCase();
            const flightCards = document.querySelectorAll(".flight-card");
            let visibleCount = 0;

            flightCards.forEach(card => {
                const originCode = card.getAttribute("data-origin-code").toLowerCase();
                const originCity = card.getAttribute("data-origin-city").toLowerCase();
                const destCode = card.getAttribute("data-dest-code").toLowerCase();
                const destCity = card.getAttribute("data-dest-city").toLowerCase();

                const matchOrigin = !originVal || originCode.includes(originVal) || originCity.includes(originVal);
                const matchDest = !destVal || destCode.includes(destVal) || destCity.includes(destVal);

                if (matchOrigin && matchDest) {
                    card.style.display = "grid";
                    visibleCount++;
                } else {
                    card.style.display = "none";
                }
            });

            const countBadge = document.querySelector(".flight-count-badge");
            if (countBadge) {
                countBadge.textContent = `${visibleCount} found`;
            }
        });
    }

    // Modal Control & Booking variables
    const modal = document.getElementById("booking-modal");
    const modalOverlay = modal.querySelector(".modal-overlay");
    const modalClose = modal.querySelector(".modal-close");
    let currentFlightId = null;
    let selectedSeat = null;

    function openModal(flightId) {
        currentFlightId = flightId;
        selectedSeat = null;
        modal.style.display = "flex";
        
        // Reset booking form and seat badge
        document.getElementById("booking-form-el").reset();
        document.getElementById("selected-seat-input").value = "";
        document.getElementById("seat-badge").style.display = "none";
        document.getElementById("seat-badge-value").textContent = "";

        // Reset boarding pass preview
        document.getElementById("bp-preview-name").textContent = "Passenger Name";
        document.getElementById("bp-preview-seat").textContent = "--";

        // Get details from card
        const card = document.querySelector(`.flight-card[data-flight-id="${flightId}"]`);
        if (card) {
            const num = card.getAttribute("data-flight-number");
            const fromCode = card.getAttribute("data-origin-code");
            const fromCity = card.getAttribute("data-origin-city");
            const toCode = card.getAttribute("data-dest-code");
            const toCity = card.getAttribute("data-dest-city");
            const depTime = card.getAttribute("data-departure-time");
            const price = card.getAttribute("data-price");

            // Set modal labels
            document.getElementById("modal-flight-num").textContent = num;
            document.getElementById("modal-route").textContent = `${fromCode} → ${toCode}`;
            document.getElementById("modal-price").textContent = `$${price}`;

            // Populate BP preview
            document.getElementById("bp-preview-num").textContent = num;
            document.getElementById("bp-preview-from-code").textContent = fromCode;
            document.getElementById("bp-preview-from-city").textContent = fromCity;
            document.getElementById("bp-preview-to-code").textContent = toCode;
            document.getElementById("bp-preview-to-city").textContent = toCity;
            document.getElementById("bp-preview-time").textContent = depTime;
            document.getElementById("bp-preview-price").textContent = `$${price}`;
        }

        // Fetch seat allocation map
        fetchSeats(flightId);
    }

    function closeModal() {
        modal.style.display = "none";
        currentFlightId = null;
        selectedSeat = null;
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalOverlay) modalOverlay.addEventListener("click", closeModal);

    // Bind all flight card "Book" buttons
    document.body.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-book-action")) {
            const flightId = e.target.getAttribute("data-flight-id");
            if (flightId) {
                openModal(flightId);
            }
        }
    });

    // Fetch Seat allocations from API
    function fetchSeats(flightId) {
        const grid = document.getElementById("seat-grid-container");
        grid.innerHTML = "<p style='color: var(--text-secondary); grid-column: span 6; text-align: center;'>Loading seats...</p>";

        fetch(`/flights/api/flight/${flightId}/seats`)
            .then(res => res.json())
            .then(data => {
                grid.innerHTML = "";
                const occupiedSeats = data.occupied || [];
                
                // Render seat grid: 10 rows, columns A, B, C, D, E, F
                const rows = 10;
                const cols = ["A", "B", "C", "D", "E", "F"];

                for (let r = 1; r <= rows; r++) {
                    cols.forEach(col => {
                        const seatNum = `${r}${col}`;
                        const isOccupied = occupiedSeats.includes(seatNum);

                        const btn = document.createElement("button");
                        btn.type = "button";
                        btn.className = `seat-btn ${isOccupied ? 'occupied' : 'available'}`;
                        btn.textContent = seatNum;
                        btn.disabled = isOccupied;

                        if (!isOccupied) {
                            btn.addEventListener("click", () => {
                                // Deselect previous seat
                                const prev = grid.querySelector(".seat-btn.selected");
                                if (prev) prev.classList.remove("selected");

                                // Select current seat
                                btn.classList.add("selected");
                                selectedSeat = seatNum;
                                
                                // Update hidden input and badges
                                document.getElementById("selected-seat-input").value = seatNum;
                                document.getElementById("seat-badge").style.display = "inline-block";
                                document.getElementById("seat-badge-value").textContent = seatNum;

                                // Update Boarding Pass Preview
                                document.getElementById("bp-preview-seat").textContent = seatNum;
                            });
                        }

                        grid.appendChild(btn);
                    });
                }
            })
            .catch(err => {
                console.error("Error fetching seats:", err);
                grid.innerHTML = "<p style='color: var(--danger); grid-column: span 6;'>Error loading seats.</p>";
            });
    }

    // Live Boarding Pass name preview
    const firstInput = document.getElementById("pass-first");
    const lastInput = document.getElementById("pass-last");

    function updateBPName() {
        const first = firstInput.value.trim();
        const last = lastInput.value.trim();
        const full = (first || last) ? `${first} ${last}` : "Passenger Name";
        document.getElementById("bp-preview-name").textContent = full;
    }

    if (firstInput) firstInput.addEventListener("input", updateBPName);
    if (lastInput) lastInput.addEventListener("input", updateBPName);

    // Form submission validation
    const bookingFormEl = document.getElementById("booking-form-el");
    if (bookingFormEl) {
        bookingFormEl.addEventListener("submit", (e) => {
            if (!selectedSeat) {
                e.preventDefault();
                alert("Please select a seat from the seat map before booking.");
            }
        });
    }
});
