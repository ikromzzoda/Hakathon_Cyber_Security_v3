import os
import tempfile
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import json

from backend.database import get_db
from backend.models import ScanHistory
from backend.services.deepfake_service import analyze_image, analyze_video

router = APIRouter()

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
VIDEO_EXTS = {".mp4", ".avi", ".mov", ".mkv", ".webm"}
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB


@router.post("/check")
async def check_deepfake(file: UploadFile = File(...), db: Session = Depends(get_db)):
    ext = os.path.splitext(file.filename.lower())[1]

    if ext not in IMAGE_EXTS and ext not in VIDEO_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Use: {', '.join(IMAGE_EXTS | VIDEO_EXTS)}",
        )

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 100MB)")

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp.write(content)
        tmp_path = tmp.name

    try:
        if ext in IMAGE_EXTS:
            result = await analyze_image(tmp_path)
        else:
            result = await analyze_video(tmp_path)

        result["filename"] = file.filename

        scan = ScanHistory(
            scan_type="deepfake",
            input_data=file.filename,
            result=json.dumps(result),
            risk_level="high" if result.get("is_deepfake") else "low",
        )
        db.add(scan)
        db.commit()
        db.refresh(scan)

        result["scan_id"] = scan.id
        return result
    finally:
        os.unlink(tmp_path)
