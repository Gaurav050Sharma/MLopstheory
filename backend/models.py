from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Enum, Text
from sqlalchemy.orm import relationship
from database import Base
import datetime
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    TECHNICIAN = "technician"
    USER = "user"

class ServiceStatus(str, enum.Enum):
    REQUESTED = "requested"
    PENDING = "pending"
    IN_PROGRESS = "in-progress"
    COMPLETED = "completed"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    # String is used in database for better compatibility with MySQL
    role = Column(String(50), default="user") # Simplification for MySQL compatibility
    
    vehicles = relationship("Vehicle", back_populates="owner")
    tasks = relationship("Service", back_populates="technician")

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    make = Column(String(100))
    model = Column(String(100))
    year = Column(Integer)
    license_plate = Column(String(50), unique=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="vehicles")
    services = relationship("Service", back_populates="vehicle")

class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"))
    technician_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    service_type = Column(String(255))
    scheduled_date = Column(DateTime)
    status = Column(String(50), default="pending") # Simplification for MySQL compatibility
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    vehicle = relationship("Vehicle", back_populates="services")
    technician = relationship("User", back_populates="tasks")
