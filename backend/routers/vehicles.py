from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import database, schemas, models, auth

router = APIRouter(
    prefix="/vehicles",
    tags=["Vehicles"]
)

@router.post("/", response_model=schemas.VehicleResponse)
def create_vehicle(vehicle: schemas.VehicleCreate, db: Session = Depends(database.get_db), current_admin: models.User = Depends(auth.get_admin_user)):
    # Check if license exists
    db_vehicle = db.query(models.Vehicle).filter(models.Vehicle.license_plate == vehicle.license_plate).first()
    if db_vehicle:
        raise HTTPException(status_code=400, detail="Vehicle already exists")
    
    new_vehicle = models.Vehicle(**vehicle.model_dump())
    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)
    return new_vehicle

@router.get("/", response_model=List[schemas.VehicleResponse])
def read_vehicles(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == models.UserRole.ADMIN:
        return db.query(models.Vehicle).all()
    elif current_user.role == models.UserRole.USER:
        # Secure IDOR fix: Strictly filter by owner_id
        return db.query(models.Vehicle).filter(models.Vehicle.owner_id == current_user.id).all()
    else:
        # Technician logic if needed
        return []

@router.get("/{vehicle_id}", response_model=schemas.VehicleResponse)
def read_vehicle(vehicle_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    vehicle = db.query(models.Vehicle).filter(models.Vehicle.id == vehicle_id).first()
    if not vehicle:
         raise HTTPException(status_code=404, detail="Vehicle not found")
         
    # IDOR Check
    if current_user.role == models.UserRole.USER and vehicle.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this vehicle")
        
    return vehicle 
