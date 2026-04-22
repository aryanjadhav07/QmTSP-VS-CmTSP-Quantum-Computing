from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import health, classical, quantum

app = FastAPI(title="Quantum vs Classical Multi-Salesman TSP API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(classical.router)
app.include_router(quantum.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Quantum vs Classical TSP API"}
