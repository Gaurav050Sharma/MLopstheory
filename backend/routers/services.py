from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import database, schemas, models, auth

router = APIRouter(
    prefix="/services",
    tags=["Services"]
)

@router.post("/", response_model=schemas.ServiceResponse)
def create_service(service: schemas.ServiceCreate, db: Session = Depends(database.get_db), current_admin: models.User = Depends(auth.get_admin_user)):
    new_service = models.Service(**service.model_dump())
    db.add(new_service)
    db.commit()
    db.refresh(new_service)
    return new_service

@router.get("/", response_model=List[schemas.ServiceResponse])
def read_services(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == models.UserRole.ADMIN:
        return db.query(models.Service).all()
    elif current_user.role == models.UserRole.TECHNICIAN:
        return db.query(models.Service).filter(models.Service.technician_id == current_user.id).all()
    elif current_user.role == models.UserRole.USER:
        # Join with vehicle to find owned services
        return db.query(models.Service).join(models.Vehicle).filter(models.Vehicle.owner_id == current_user.id).all()
    return []

@router.put("/{service_id}", response_model=schemas.ServiceResponse)
def update_service(service_id: int, service_update: schemas.ServiceUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    service_query = db.query(models.Service).filter(models.Service.id == service_id)
    service = service_query.first()
    
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    # Authorization logic
    if current_user.role == models.UserRole.ADMIN:
        pass # Admin can do anything
    elif current_user.role == models.UserRole.TECHNICIAN:
        if service.technician_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to update this service")
        # Technician can only update status to COMPLETED or IN_PROGRESS, add notes
    else:
         raise HTTPException(status_code=403, detail="Not authorized")

    service.status = service_update.status
    if service_update.notes:
        service.notes = service_update.notes
        
    db.commit()
    db.refresh(service)
    return service
