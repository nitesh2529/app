from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import base64
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'gym-trainer-secret-key-change-in-production')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    password_hash: str
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    fitness_goal: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    fitness_goal: Optional[str] = None

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    fitness_goal: Optional[str] = None

class Exercise(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    category: str
    duration: int
    calories_per_minute: float
    video_url: Optional[str] = None
    video_data: Optional[str] = None
    difficulty: str
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExerciseCreate(BaseModel):
    title: str
    description: str
    category: str
    duration: int
    calories_per_minute: float
    difficulty: str

class ExerciseResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    category: str
    duration: int
    calories_per_minute: float
    video_url: Optional[str] = None
    difficulty: str
    created_by: str
    created_at: datetime

class WorkoutPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    exercises: List[str]
    scheduled_date: datetime
    completed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WorkoutPlanCreate(BaseModel):
    title: str
    exercises: List[str]
    scheduled_date: datetime

class WorkoutPlanResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    title: str
    exercises: List[str]
    scheduled_date: datetime
    completed: bool
    created_at: datetime

class Progress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    date: datetime
    weight: Optional[float] = None
    calories_burned: float
    workout_duration: int
    exercises_completed: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProgressCreate(BaseModel):
    weight: Optional[float] = None
    calories_burned: float
    workout_duration: int
    exercises_completed: int

class ProgressResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    date: datetime
    weight: Optional[float] = None
    calories_burned: float
    workout_duration: int
    exercises_completed: int

class CalorieCalculation(BaseModel):
    weight: float
    duration: int
    exercise_type: str
    calories_burned: float

class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

class DietPlan(BaseModel):
    meal_plan: str
    calories: int
    protein: int
    carbs: int
    fats: int

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/auth/signup")
async def signup(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=hash_password(user_data.password)
    )
    
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    token = create_token(user.id, user.email)
    return {"token": token, "user": UserProfile(**user.model_dump())}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user_doc['id'], user_doc['email'])
    return {"token": token, "user": UserProfile(**user_doc)}

@api_router.get("/user/profile", response_model=UserProfile)
async def get_profile(current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    return UserProfile(**user_doc)

@api_router.put("/user/profile", response_model=UserProfile)
async def update_profile(profile_data: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in profile_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    await db.users.update_one(
        {"id": current_user['user_id']},
        {"$set": update_data}
    )
    
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    return UserProfile(**user_doc)

@api_router.post("/exercises", response_model=ExerciseResponse)
async def create_exercise(exercise_data: ExerciseCreate, current_user: dict = Depends(get_current_user)):
    exercise = Exercise(
        **exercise_data.model_dump(),
        created_by=current_user['user_id']
    )
    
    doc = exercise.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.exercises.insert_one(doc)
    
    return ExerciseResponse(**exercise.model_dump())

@api_router.post("/exercises/upload")
async def upload_exercise(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    duration: int = Form(...),
    calories_per_minute: float = Form(...),
    difficulty: str = Form(...),
    video: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    video_data = await video.read()
    video_base64 = base64.b64encode(video_data).decode('utf-8')
    
    exercise = Exercise(
        title=title,
        description=description,
        category=category,
        duration=duration,
        calories_per_minute=calories_per_minute,
        difficulty=difficulty,
        video_data=video_base64,
        created_by=current_user['user_id']
    )
    
    doc = exercise.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.exercises.insert_one(doc)
    
    return {"id": exercise.id, "message": "Exercise uploaded successfully"}

@api_router.get("/exercises", response_model=List[ExerciseResponse])
async def get_exercises(category: Optional[str] = None):
    query = {}
    if category:
        query['category'] = category
    
    exercises = await db.exercises.find(query, {"_id": 0, "video_data": 0}).to_list(100)
    for ex in exercises:
        if isinstance(ex['created_at'], str):
            ex['created_at'] = datetime.fromisoformat(ex['created_at'])
    
    return [ExerciseResponse(**ex) for ex in exercises]

@api_router.get("/exercises/{exercise_id}", response_model=ExerciseResponse)
async def get_exercise(exercise_id: str):
    exercise = await db.exercises.find_one({"id": exercise_id}, {"_id": 0, "video_data": 0})
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    
    if isinstance(exercise['created_at'], str):
        exercise['created_at'] = datetime.fromisoformat(exercise['created_at'])
    
    return ExerciseResponse(**exercise)

@api_router.get("/exercises/{exercise_id}/video")
async def get_exercise_video(exercise_id: str):
    exercise = await db.exercises.find_one({"id": exercise_id}, {"_id": 0})
    if not exercise or not exercise.get('video_data'):
        raise HTTPException(status_code=404, detail="Video not found")
    
    return {"video_data": exercise['video_data']}

@api_router.post("/workouts", response_model=WorkoutPlanResponse)
async def create_workout(workout_data: WorkoutPlanCreate, current_user: dict = Depends(get_current_user)):
    workout = WorkoutPlan(
        **workout_data.model_dump(),
        user_id=current_user['user_id']
    )
    
    doc = workout.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['scheduled_date'] = doc['scheduled_date'].isoformat()
    await db.workouts.insert_one(doc)
    
    return WorkoutPlanResponse(**workout.model_dump())

@api_router.get("/workouts", response_model=List[WorkoutPlanResponse])
async def get_workouts(current_user: dict = Depends(get_current_user)):
    workouts = await db.workouts.find({"user_id": current_user['user_id']}, {"_id": 0}).to_list(100)
    for w in workouts:
        if isinstance(w['created_at'], str):
            w['created_at'] = datetime.fromisoformat(w['created_at'])
        if isinstance(w['scheduled_date'], str):
            w['scheduled_date'] = datetime.fromisoformat(w['scheduled_date'])
    
    return [WorkoutPlanResponse(**w) for w in workouts]

@api_router.put("/workouts/{workout_id}/complete")
async def complete_workout(workout_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.workouts.update_one(
        {"id": workout_id, "user_id": current_user['user_id']},
        {"$set": {"completed": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    return {"message": "Workout marked as complete"}

@api_router.post("/progress", response_model=ProgressResponse)
async def add_progress(progress_data: ProgressCreate, current_user: dict = Depends(get_current_user)):
    progress = Progress(
        **progress_data.model_dump(),
        user_id=current_user['user_id'],
        date=datetime.now(timezone.utc)
    )
    
    doc = progress.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['date'] = doc['date'].isoformat()
    await db.progress.insert_one(doc)
    
    return ProgressResponse(**progress.model_dump())

@api_router.get("/progress", response_model=List[ProgressResponse])
async def get_progress(current_user: dict = Depends(get_current_user), days: int = 30):
    start_date = datetime.now(timezone.utc) - timedelta(days=days)
    
    progress_list = await db.progress.find(
        {"user_id": current_user['user_id']},
        {"_id": 0}
    ).sort("date", -1).to_list(100)
    
    for p in progress_list:
        if isinstance(p['date'], str):
            p['date'] = datetime.fromisoformat(p['date'])
        if isinstance(p.get('created_at'), str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    
    return [ProgressResponse(**p) for p in progress_list]

@api_router.post("/calculator/calories", response_model=CalorieCalculation)
async def calculate_calories(weight: float, duration: int, exercise_type: str):
    met_values = {
        'running': 9.8,
        'cycling': 7.5,
        'swimming': 8.0,
        'walking': 3.8,
        'yoga': 2.5,
        'strength_training': 6.0,
        'hiit': 10.0,
        'aerobics': 7.0
    }
    
    met = met_values.get(exercise_type.lower(), 5.0)
    calories = (met * weight * duration) / 60
    
    return CalorieCalculation(
        weight=weight,
        duration=duration,
        exercise_type=exercise_type,
        calories_burned=round(calories, 2)
    )

@api_router.post("/ai/chat", response_model=ChatResponse)
async def ai_chat(message: ChatMessage, current_user: dict = Depends(get_current_user)):
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"user_{current_user['user_id']}",
            system_message="You are a professional fitness trainer and nutritionist. Provide personalized workout advice, diet recommendations, and motivational support. Keep responses concise and actionable."
        ).with_model("gemini", "gemini-3-flash-preview")
        
        user_message = UserMessage(text=message.message)
        response = await chat.send_message(user_message)
        
        return ChatResponse(response=response)
    except Exception as e:
        logging.error(f"AI chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI service error")

@api_router.post("/diet/generate")
async def generate_diet_plan(current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"diet_{current_user['user_id']}",
            system_message="You are a professional nutritionist. Create detailed meal plans based on user information."
        ).with_model("gemini", "gemini-3-flash-preview")
        
        prompt = f"""Create a daily meal plan for:
        Age: {user_doc.get('age', 'Not specified')}
        Weight: {user_doc.get('weight', 'Not specified')} kg
        Height: {user_doc.get('height', 'Not specified')} cm
        Fitness Goal: {user_doc.get('fitness_goal', 'General fitness')}
        
        Provide:
        1. Breakfast, Lunch, Dinner, and 2 Snacks
        2. Total calories and macros (protein, carbs, fats in grams)
        3. Keep it balanced and realistic
        """
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return {"meal_plan": response}
    except Exception as e:
        logging.error(f"Diet plan generation error: {str(e)}")
        raise HTTPException(status_code=500, detail="AI service error")

@api_router.get("/")
async def root():
    return {"message": "Gym Trainer API"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()