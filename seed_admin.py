from backend import models, database, auth
from sqlalchemy.orm import Session

def seed_admin():
    db = database.SessionLocal()
    try:
        email = "admin@gearguard.com"
        password = "1234567890"
        
        # Check if exists
        user = db.query(models.User).filter(models.User.email == email).first()
        if user:
            print(f"User {email} already exists. Updating role to admin.")
            user.role = "admin"
            user.hashed_password = auth.get_password_hash(password) # Reset pass to ensure it matches
        else:
            print(f"Creating new admin user: {email}")
            user = models.User(
                email=email,
                full_name="System Administrator",
                hashed_password=auth.get_password_hash(password),
                role="admin"
            )
            db.add(user)
        
        db.commit()
        print("Admin user seeded successfully.")
    except Exception as e:
        print(f"Error seeding admin: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_admin()
