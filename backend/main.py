import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from backend.database import create_tables
from backend.routers import url_router, text_router, deepfake_router, history_router

app = FastAPI(title="CyberShield", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    create_tables()


app.include_router(url_router.router, prefix="/api/url", tags=["URL Check"])
app.include_router(text_router.router, prefix="/api/text", tags=["Text Analysis"])
app.include_router(deepfake_router.router, prefix="/api/deepfake", tags=["Deepfake"])
app.include_router(history_router.router, prefix="/api/history", tags=["History"])

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend")

app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.get("/")
async def serve_index():
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))
