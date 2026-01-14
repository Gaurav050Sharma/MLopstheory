from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, users, vehicles, services

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Fleet Maintenance API")

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(vehicles.router)
app.include_router(services.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Fleet Maintenance API"}
