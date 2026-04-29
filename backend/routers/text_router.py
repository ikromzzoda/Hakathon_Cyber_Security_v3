from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import json

from backend.database import get_db
from backend.models import ScanHistory
from backend.services.text_service import analyze_text

router = APIRouter()


class TextRequest(BaseModel):
    text: str


@router.post("/check")
async def check_text(request: TextRequest, db: Session = Depends(get_db)):
    if len(request.text.strip()) < 10:
        raise HTTPException(status_code=400, detail="Text is too short for analysis (min 10 characters)")

    try:
        result = await analyze_text(request.text)

        scan = ScanHistory(
            scan_type="text",
            input_data=request.text[:200],
            result=json.dumps(result),
            risk_level=result.get("risk_level", "low"),
        )
        db.add(scan)
        db.commit()
        db.refresh(scan)

        result["scan_id"] = scan.id
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
