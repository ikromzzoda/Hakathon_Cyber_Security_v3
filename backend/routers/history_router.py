from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import json

from backend.database import get_db
from backend.models import ScanHistory

router = APIRouter()


@router.get("/")
async def get_history(limit: int = 50, scan_type: str = "all", db: Session = Depends(get_db)):
    query = db.query(ScanHistory)
    if scan_type != "all":
        query = query.filter(ScanHistory.scan_type == scan_type)

    scans = query.order_by(ScanHistory.created_at.desc()).limit(limit).all()

    return [
        {
            "id": s.id,
            "scan_type": s.scan_type,
            "input_data": s.input_data,
            "result": json.loads(s.result),
            "risk_level": s.risk_level,
            "created_at": s.created_at.isoformat() if s.created_at else None,
        }
        for s in scans
    ]


@router.get("/stats")
async def get_stats(db: Session = Depends(get_db)):
    total = db.query(ScanHistory).count()
    high = db.query(ScanHistory).filter(ScanHistory.risk_level == "high").count()
    medium = db.query(ScanHistory).filter(ScanHistory.risk_level == "medium").count()

    return {
        "total_scans": total,
        "high_risk": high,
        "medium_risk": medium,
        "low_risk": total - high - medium,
        "by_type": {
            "url": db.query(ScanHistory).filter(ScanHistory.scan_type == "url").count(),
            "text": db.query(ScanHistory).filter(ScanHistory.scan_type == "text").count(),
            "deepfake": db.query(ScanHistory).filter(ScanHistory.scan_type == "deepfake").count(),
        },
    }


@router.delete("/{scan_id}")
async def delete_scan(scan_id: int, db: Session = Depends(get_db)):
    scan = db.query(ScanHistory).filter(ScanHistory.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    db.delete(scan)
    db.commit()
    return {"message": "Deleted"}
