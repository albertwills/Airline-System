from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse, HttpResponse
from django.utils import timezone
import datetime
from .models import Airport, Flight, Passenger, SeatAllocation

def index(request):
    flights = Flight.objects.all().order_by("departure_time")
    airports = Airport.objects.all().order_by("city")
    passengers = Passenger.objects.all().prefetch_related("seat_allocations", "seat_allocations__flight")
    
    return render(request, "flights/index.html", {
        "flights": flights,
        "airports": airports,
        "passengers": passengers
    })

def api_flight_seats(request, flight_id):
    flight = get_object_or_404(Flight, pk=flight_id)
    allocations = SeatAllocation.objects.filter(flight=flight)
    occupied = [alloc.seat_number for alloc in allocations]
    return JsonResponse({"occupied": occupied})

def book(request):
    if request.method == "POST":
        flight_id = request.POST.get("flight_id")
        first = request.POST.get("first").strip()
        last = request.POST.get("last").strip()
        seat_number = request.POST.get("seat_number").strip()

        flight = get_object_or_404(Flight, pk=flight_id)

        # Check if seat already allocated
        if SeatAllocation.objects.filter(flight=flight, seat_number=seat_number).exists():
            return HttpResponse("Error: This seat is already occupied on this flight.", status=400)

        # Create or fetch passenger
        passenger, created = Passenger.objects.get_or_create(first=first, last=last)
        
        # Link passenger to flight (ManyToManyField)
        passenger.flights.add(flight)

        # Create SeatAllocation
        allocation = SeatAllocation.objects.create(
            flight=flight,
            passenger=passenger,
            seat_number=seat_number
        )

        return redirect("boarding_pass", allocation_id=allocation.id)
    return redirect("index")

def boarding_pass(request, allocation_id):
    allocation = get_object_or_404(SeatAllocation, pk=allocation_id)
    flight = allocation.flight

    # Boarding time is 45 minutes before departure
    boarding_time = None
    if flight.departure_time:
        boarding_time = flight.departure_time - datetime.timedelta(minutes=45)
    
    # Generate a deterministic gate based on flight number
    gate_num = (flight.id % 15) + 1
    gate = f"B{gate_num}"

    return render(request, "flights/boarding_pass.html", {
        "allocation": allocation,
        "boarding_time": boarding_time,
        "gate": gate
    })

def add_airport(request):
    if request.method == "POST":
        code = request.POST.get("code").strip().upper()
        city = request.POST.get("city").strip()
        
        if code and city:
            Airport.objects.create(code=code, city=city)
    return redirect("index")

def add_flight(request):
    if request.method == "POST":
        flight_number = request.POST.get("flight_number").strip().upper()
        duration = int(request.POST.get("duration"))
        origin_id = request.POST.get("origin")
        destination_id = request.POST.get("destination")
        price = float(request.POST.get("price"))
        capacity = int(request.POST.get("capacity"))
        departure_str = request.POST.get("departure_time")

        origin = get_object_or_404(Airport, pk=origin_id)
        destination = get_object_or_404(Airport, pk=destination_id)

        # Parse datetime string (YYYY-MM-DDTHH:MM)
        departure_time = timezone.datetime.strptime(departure_str, "%Y-%m-%dT%H:%M")
        # Ensure it has timezone info
        departure_time = timezone.make_aware(departure_time, timezone.get_default_timezone())

        Flight.objects.create(
            flight_number=flight_number,
            duration=duration,
            origin=origin,
            destination=destination,
            price=price,
            capacity=capacity,
            departure_time=departure_time
        )
    return redirect("index")
