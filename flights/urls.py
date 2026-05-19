from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("api/flight/<int:flight_id>/seats", views.api_flight_seats, name="api_flight_seats"),
    path("book", views.book, name="book"),
    path("boarding-pass/<int:allocation_id>", views.boarding_pass, name="boarding_pass"),
    path("admin/add-airport", views.add_airport, name="add_airport"),
    path("admin/add-flight", views.add_flight, name="add_flight"),
]