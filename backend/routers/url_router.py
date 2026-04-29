from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import json

from backend.database import get_db
from backend.models import ScanHistory
from backend.services.url_service import analyze_url

router = APIRouter()


class URLRequest(BaseModel):
    url: str


@router.post("/check")
async def check_url(request: URLRequest, db: Session = Depends(get_db)):
    if not request.url.strip():
        raise HTTPException(status_code=400, detail="URL cannot be empty")

    url = request.url.strip()
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        result = await analyze_url(url)

        scan = ScanHistory(
            scan_type="url",
            input_data=url,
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
