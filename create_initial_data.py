import sys
import os
# Add backend directory to sys.path so that 'import database' inside models.py works
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import SessionLocal, engine, Base
from models import User
from auth import get_password_hash

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

def init_db():
    db = SessionLocal()
    # Check if admin exists
    admin = db.query(User).filter(User.email == "admin@fleet.com").first()
    if not admin:
        print("Creating admin user...")
        # role is now a String "admin", "technician", "user"
        admin_user = User(
            email="admin@fleet.com",
            hashed_password=get_password_hash("admin123"),
            role="admin" 
        )
        db.add(admin_user)
        db.commit()
        print("Admin user created: admin@fleet.com / admin123")
    else:
        print("Admin user already exists.")
    
    # Create a technician
    tech = db.query(User).filter(User.email == "tech@fleet.com").first()
    if not tech:
        print("Creating technician user...")
        tech_user = User(
            email="tech@fleet.com",
            hashed_password=get_password_hash("tech123"),
            role="technician"
        )
        db.add(tech_user)
        db.commit()
        print("Technician user created: tech@fleet.com / tech123")

    # Create a normal user
    user = db.query(User).filter(User.email == "user@fleet.com").first()
    if not user:
        print("Creating regular user...")
        user_user = User(
            email="user@fleet.com",
            hashed_password=get_password_hash("user123"),
            role="user"
        )
        db.add(user_user)
        db.commit()
        print("Regular user created: user@fleet.com / user123")
        
    db.close()

if __name__ == "__main__":
    init_db()
