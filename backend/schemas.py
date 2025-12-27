from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum

class RequestStatus(str, Enum):
    NEW = "new"
    IN_PROGRESS = "in_progress"
    REPAIRED = "repaired"
    SCRAP = "scrap"

class RequestType(str, Enum):
    CORRECTIVE = "corrective"
    PREVENTIVE = "preventive"

# --- User Schemas ---
class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    role: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class TechnicianBase(BaseModel):
    name: str

class TechnicianCreate(TechnicianBase):
    pass

class Technician(TechnicianBase):
    id: int
    team_id: Optional[int]
    class Config:
        from_attributes = True

class TeamBase(BaseModel):
    name: str

class TeamCreate(TeamBase):
    pass

class Team(TeamBase):
    id: int
    technicians: List[Technician] = []
    class Config:
        from_attributes = True

class EquipmentBase(BaseModel):
    name: str
    serial_number: str
    department: str
    employee: Optional[str] = None
    purchase_date: datetime
    warranty_expiration: Optional[datetime] = None
    location: str
    maintenance_team_id: Optional[int] = None
    default_technician_id: Optional[int] = None

class EquipmentCreate(EquipmentBase):
    pass

class Equipment(EquipmentBase):
    id: int
    is_usable: bool
    class Config:
        from_attributes = True

class MaintenanceRequestBase(BaseModel):
    subject: str
    request_type: RequestType
    scheduled_date: Optional[datetime] = None
    equipment_id: int
    team_id: Optional[int] = None
    technician_id: Optional[int] = None

class MaintenanceRequestCreate(MaintenanceRequestBase):
    pass

class MaintenanceRequestUpdate(BaseModel):
    status: Optional[RequestStatus] = None
    duration_hours: Optional[float] = None
    technician_id: Optional[int] = None # For assignment

class MaintenanceRequest(MaintenanceRequestBase):
    id: int
    status: RequestStatus
    duration_hours: float
    class Config:
        from_attributes = True
