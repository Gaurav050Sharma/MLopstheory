from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import UserRole, ServiceStatus

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[UserRole] = None

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    role: UserRole = UserRole.USER

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Vehicle Schemas
class VehicleBase(BaseModel):
    make: str
    model: str
    year: int
    license_plate: str

class VehicleCreate(VehicleBase):
    owner_id: int

class VehicleResponse(VehicleBase):
    id: int
    owner_id: int

    class Config:
        from_attributes = True

# Service Schemas
class ServiceBase(BaseModel):
    service_type: str
    scheduled_date: datetime
    notes: Optional[str] = None

class ServiceCreate(ServiceBase):
    vehicle_id: int
    technician_id: Optional[int] = None

# User Service Request (without technician assignment)
class ServiceRequest(BaseModel):
    vehicle_id: int
    service_type: str
    scheduled_date: datetime
    notes: Optional[str] = None

# Admin Approval Schema
class ServiceApproval(BaseModel):
    approved: bool
    technician_id: Optional[int] = None
    rejection_reason: Optional[str] = None

class ServiceUpdate(BaseModel):
    status: ServiceStatus
    notes: Optional[str] = None

class ServiceResponse(ServiceBase):
    id: int
    vehicle_id: int
    technician_id: Optional[int]
    status: ServiceStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
