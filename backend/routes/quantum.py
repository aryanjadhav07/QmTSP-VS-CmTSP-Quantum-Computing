import time
import numpy as np
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

from qiskit.primitives import StatevectorSampler
from qiskit_algorithms import QAOA
from qiskit_algorithms.optimizers import COBYLA
from qiskit_optimization import QuadraticProgram
from qiskit_optimization.algorithms import MinimumEigenOptimizer

router = APIRouter()

class TSPRequest(BaseModel):
    cities: int
    salesmen: int

class TSPResponse(BaseModel):
    routes: List[List[int]]
    total_distance: float
    time_taken: float

@router.post("/solve-quantum", tags=["quantum"], response_model=TSPResponse)
async def solve_quantum(payload: TSPRequest):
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

    dist = np.array([row[:n] for row in base_dist[:n]])

    cities = list(range(1, n))
    groups = [[] for _ in range(m)]

    if m > 0:
        for idx, city in enumerate(cities):
            groups[idx % m].append(city)

    def solve_sub_tsp(assigned):
        if not assigned:
            return [0, 0], 0

        qp = QuadraticProgram()
        vars_map = {}
        nodes = [0] + assigned

        for i in nodes:
            for j in nodes:
                if i != j:
                    name = f"x_{i}_{j}"
                    qp.binary_var(name)
                    vars_map[(i, j)] = name

        # Objective
        linear = {}
        for i in nodes:
            for j in nodes:
                if i != j:
                    linear[vars_map[(i, j)]] = int(dist[i][j])

        qp.minimize(linear=linear)

        # Leave once
        for i in nodes:
            coeff = {}
            for j in nodes:
                if i != j:
                    coeff[vars_map[(i, j)]] = 1
            qp.linear_constraint(linear=coeff, sense="==", rhs=1)

        # Enter once
        for j in nodes:
            coeff = {}
            for i in nodes:
                if i != j:
                    coeff[vars_map[(i, j)]] = 1
            qp.linear_constraint(linear=coeff, sense="==", rhs=1)

        # QAOA
        sampler = StatevectorSampler()
        optimizer = COBYLA(maxiter=15)

        qaoa = QAOA(
            sampler=sampler,
            optimizer=optimizer,
            reps=1
        )

        solver = MinimumEigenOptimizer(qaoa)
        result = solver.solve(qp)

        # Decode route
        selected = []

        for (i, j), name in vars_map.items():
            idx = qp.variables_index[name]
            if result.x[idx] > 0.5:
                selected.append((i, j))

        route = [0]
        current = 0
        visited = set()

        while True:
            next_city = None

            for a, b in selected:
                if a == current and (a, b) not in visited:
                    next_city = b
                    visited.add((a, b))
                    break

            if next_city is None:
                break

            route.append(next_city)
            current = next_city

            if current == 0:
                break

        # Ensure return to depot
        if route[-1] != 0:
            route.append(0)

        # Calculate actual route distance
        total_cost = 0
        for i in range(len(route) - 1):
            total_cost += dist[route[i]][route[i + 1]]

        return route, total_cost

    final_routes = []
    grand_total = 0

    if m <= 0 or n <= 1:
        return TSPResponse(routes=[], total_distance=0, time_taken=0)

    for i in range(m):
        route, cost = solve_sub_tsp(groups[i])
        grand_total += cost
        final_routes.append(route)

    end_time = time.time()
    total_time = end_time - start_time

    return TSPResponse(
        routes=final_routes,
        total_distance=grand_total,
        time_taken=total_time
    )
