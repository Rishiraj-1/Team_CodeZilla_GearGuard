from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database, auth
from .database import engine
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import timedelta
import logging

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="GearGuard API")

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Welcome to GearGuard API"}

# --- Auth ---
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = auth.jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)
    except auth.JWTError:
        raise credentials_exception
    
    user = db.query(models.User).filter(models.User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(email=user.email, full_name=user.full_name, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.User)
def read_users_me(current_user: schemas.User = Depends(get_current_user)):
    return current_user

@app.get("/users/", response_model=List[schemas.User])
def read_all_users(db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(models.User).all()

# --- Equipment ---
@app.post("/equipment/", response_model=schemas.Equipment)
def create_equipment(equipment: schemas.EquipmentCreate, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    db_equipment = models.Equipment(**equipment.dict())
    db.add(db_equipment)
    db.commit()
    db.refresh(db_equipment)
    return db_equipment

@app.get("/equipment/", response_model=List[schemas.Equipment])
def read_equipment(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Equipment).offset(skip).limit(limit).all()

@app.get("/equipment/{equipment_id}", response_model=schemas.Equipment)
def read_equipment_by_id(equipment_id: int, db: Session = Depends(get_db)):
    db_equipment = db.query(models.Equipment).filter(models.Equipment.id == equipment_id).first()
    if db_equipment is None:
        raise HTTPException(status_code=404, detail="Equipment not found")
    return db_equipment

# --- Teams ---
@app.post("/teams/", response_model=schemas.Team)
def create_team(team: schemas.TeamCreate, db: Session = Depends(get_db)):
    db_team = models.Team(name=team.name)
    db.add(db_team)
    db.commit()
    db.refresh(db_team)
    return db_team

@app.get("/teams/", response_model=List[schemas.Team])
def read_teams(db: Session = Depends(get_db)):
    return db.query(models.Team).all()

# --- Technicians ---
@app.post("/technicians/", response_model=schemas.Technician)
def create_technician(technician: schemas.TechnicianCreate, team_id: int, db: Session = Depends(get_db)):
    # Verify team exists
    if not db.query(models.Team).filter(models.Team.id == team_id).first():
        raise HTTPException(status_code=404, detail="Team not found")
    
    db_tech = models.Technician(**technician.dict(), team_id=team_id)
    db.add(db_tech)
    db.commit()
    db.refresh(db_tech)
    return db_tech

@app.get("/technicians/", response_model=List[schemas.Technician])
def read_technicians(db: Session = Depends(get_db)):
    return db.query(models.Technician).all()

# --- Maintenance Requests ---
@app.post("/requests/", response_model=schemas.MaintenanceRequest)
def create_request(request: schemas.MaintenanceRequestCreate, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    # Auto-assign team if not provided, based on equipment
    request_data = request.dict()
    if not request_data.get('team_id'):
        equipment = db.query(models.Equipment).filter(models.Equipment.id == request.equipment_id).first()
        if equipment and equipment.maintenance_team_id:
            request_data['team_id'] = equipment.maintenance_team_id
            
    db_request = models.MaintenanceRequest(**request_data)
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    return db_request

@app.get("/requests/", response_model=List[schemas.MaintenanceRequest])
def read_requests(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.MaintenanceRequest).offset(skip).limit(limit).all()

@app.get("/equipment/{equipment_id}/requests", response_model=List[schemas.MaintenanceRequest])
def read_requests_for_equipment(equipment_id: int, db: Session = Depends(get_db)):
    return db.query(models.MaintenanceRequest).filter(models.MaintenanceRequest.equipment_id == equipment_id).all()

@app.put("/requests/{request_id}", response_model=schemas.MaintenanceRequest)
def update_request(request_id: int, update_data: schemas.MaintenanceRequestUpdate, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    db_request = db.query(models.MaintenanceRequest).filter(models.MaintenanceRequest.id == request_id).first()
    if not db_request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if update_data.status:
        db_request.status = update_data.status
        # Logic for Scrap
        if update_data.status == models.RequestStatus.SCRAP:
             db_request.equipment.is_usable = False

    if update_data.duration_hours is not None:
        db_request.duration_hours = update_data.duration_hours
    
    if update_data.technician_id:
        db_request.technician_id = update_data.technician_id

    db.commit()
    db.refresh(db_request)
    return db_request
