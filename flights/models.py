from django.db import models

class Airport(models.Model):
    code = models.CharField(max_length=10)
    city = models.CharField(max_length=64)

    def __str__(self):
        return f"{self.code} ({self.city})"

class Flight(models.Model):
    origin = models.ForeignKey(Airport, on_delete=models.CASCADE, related_name="Departures")
    destination = models.ForeignKey(Airport, on_delete=models.CASCADE, related_name="Arrivals")
    duration = models.IntegerField()
    flight_number = models.CharField(max_length=10, default="NL-001")
    departure_time = models.DateTimeField(null=True, blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2, default=150.00)
    capacity = models.IntegerField(default=150)

    def __str__(self):
        return f"{self.flight_number}: {self.origin} to {self.destination}"

class Passenger(models.Model):
    first = models.CharField(max_length=64)
    last = models.CharField(max_length=64)
    flights = models.ManyToManyField(Flight, blank=True, related_name="passengers")

    def __str__(self):
        return f"{self.first} {self.last}"

class SeatAllocation(models.Model):
    flight = models.ForeignKey(Flight, on_delete=models.CASCADE, related_name="seat_allocations")
    passenger = models.ForeignKey(Passenger, on_delete=models.CASCADE, related_name="seat_allocations")
    seat_number = models.CharField(max_length=10)

    class Meta:
        unique_together = ('flight', 'seat_number')

    def __str__(self):
        return f"{self.passenger.first} {self.passenger.last} - Flight {self.flight.flight_number} - Seat {self.seat_number}"