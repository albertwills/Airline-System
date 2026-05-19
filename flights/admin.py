from django.contrib import admin
from .models import Airport, Flight, Passenger, SeatAllocation

class AirportAdmin(admin.ModelAdmin):
    list_display = ("id", "code", "city")

class FlightAdmin(admin.ModelAdmin):
    list_display = ("id", "flight_number", "origin", "destination", "duration", "departure_time", "price", "capacity")

class PassengerAdmin(admin.ModelAdmin):
    list_display = ("id", "first", "last")
    filter_horizontal = ("flights",)

class SeatAllocationAdmin(admin.ModelAdmin):
    list_display = ("id", "flight", "passenger", "seat_number")

admin.site.register(Airport, AirportAdmin)
admin.site.register(Flight, FlightAdmin)
admin.site.register(Passenger, PassengerAdmin)
admin.site.register(SeatAllocation, SeatAllocationAdmin)

