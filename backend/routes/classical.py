import math
import time
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

class TSPRequest(BaseModel):
    cities: int
    salesmen: int

class TSPResponse(BaseModel):
    routes: List[List[int]]
    total_distance: float
    time_taken: float

@router.post("/solve-classical", tags=["classical"], response_model=TSPResponse)
async def solve_classical(payload: TSPRequest):
    start_time = time.time()
    
    n = payload.cities
    m = payload.salesmen

    if m > n - 1:
        m = n - 1

    base_dist = [
        [0, 30, 13, 10, 33, 18],
        [30, 0, 17, 17, 14, 33],
        [13, 17, 0, 13, 31, 33],
        [10, 17, 13, 0, 38, 27],
        [33, 14, 31, 38, 0, 12],
        [18, 33, 33, 27, 12, 0]
    ]

    dist = [row[:n] for row in base_dist[:n]]

    depot = 0
    unvisited = set(range(1, n))

    routes = []
    costs = []

    if m <= 0 or n <= 1:
        return TSPResponse(routes=[], total_distance=0, time_taken=0)

    for s in range(m):
        route = [depot]
        current = depot
        total_cost = 0

        remaining_salesmen = m - s
        target = math.ceil(len(unvisited) / remaining_salesmen)

        while unvisited and len(route) - 1 < target:
            next_city = min(unvisited, key=lambda city: dist[current][city])
            total_cost += dist[current][next_city]
            route.append(next_city)
            current = next_city
            unvisited.remove(next_city)

        # return to depot
        total_cost += dist[current][depot]
        route.append(depot)

        routes.append(route)
        costs.append(total_cost)

    # Handle leftover cities
    if unvisited and routes:
        route = routes[-1][:-1]
        current = route[-1]

        # remove previous return-to-depot cost
        costs[-1] -= dist[current][depot]

        while unvisited:
            next_city = min(unvisited, key=lambda city: dist[current][city])
            costs[-1] += dist[current][next_city]
            route.append(next_city)
            current = next_city
            unvisited.remove(next_city)

        costs[-1] += dist[current][depot]
        route.append(depot)
        routes[-1] = route

    end_time = time.time()
    total_time = end_time - start_time
    grand_total = sum(costs)

    return TSPResponse(
        routes=routes,
        total_distance=grand_total,
        time_taken=total_time
    )
