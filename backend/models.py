from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Enum
from sqlalchemy.orm import relationship
from .database import Base
import datetime
import enum

class RequestStatus(str, enum.Enum):
    NEW = "new"
    IN_PROGRESS = "in_progress"
    REPAIRED = "repaired"
    SCRAP = "scrap"

class RequestType(str, enum.Enum):
    CORRECTIVE = "corrective"
    PREVENTIVE = "preventive"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default="user") # admin, technician, manager
    is_active = Column(Boolean, default=True)

class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    
    technicians = relationship("Technician", back_populates="team")
    requests = relationship("MaintenanceRequest", back_populates="team")

class Technician(Base):
    __tablename__ = "technicians"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    team_id = Column(Integer, ForeignKey("teams.id"))
    
    team = relationship("Team", back_populates="technicians")
    requests_assigned = relationship("MaintenanceRequest", back_populates="technician")

class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    serial_number = Column(String, unique=True, index=True)
    department = Column(String)
    employee = Column(String, nullable=True) # Assigned employee name
    purchase_date = Column(DateTime)
    warranty_expiration = Column(DateTime, nullable=True)
    location = Column(String)
    is_usable = Column(Boolean, default=True) # Set to false if SCRAP

    maintenance_team_id = Column(Integer, ForeignKey("teams.id"), nullable=True)
    team = relationship("Team") 
    
    default_technician_id = Column(Integer, ForeignKey("technicians.id"), nullable=True)
    default_technician = relationship("Technician", foreign_keys=[default_technician_id])

    requests = relationship("MaintenanceRequest", back_populates="equipment")

class MaintenanceRequest(Base):
    __tablename__ = "maintenance_requests"

    id = Column(Integer, primary_key=True, index=True)
    subject = Column(String)
    request_type = Column(String, default=RequestType.CORRECTIVE) # Corrective or Preventive
    status = Column(String, default=RequestStatus.NEW)
    
    scheduled_date = Column(DateTime, default=datetime.datetime.utcnow)
    duration_hours = Column(Float, default=0.0)
    
    equipment_id = Column(Integer, ForeignKey("equipment.id"))
    equipment = relationship("Equipment", back_populates="requests")
    
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=True)
    team = relationship("Team", back_populates="requests")
    
    technician_id = Column(Integer, ForeignKey("technicians.id"), nullable=True)
    technician = relationship("Technician", back_populates="requests_assigned")
