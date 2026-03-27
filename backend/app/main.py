from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, user, categories, generate, subscription, admin, quotes

app = FastAPI(
    title="Lookma API",
    description="AI-powered photo generator for Indian audiences",
    version="1.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(auth.router)
app.include_router(user.router)
app.include_router(categories.router)
app.include_router(generate.router)
app.include_router(subscription.router)
app.include_router(admin.router)
app.include_router(quotes.router)


@app.get("/")
async def root():
    return {
        "app": "Lookma API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
