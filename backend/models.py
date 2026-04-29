from sqlalchemy import Column, Integer, String, DateTime, Text
from datetime import datetime
from backend.database import Base


class ScanHistory(Base):
    __tablename__ = "scan_history"

    id = Column(Integer, primary_key=True, index=True)
    scan_type = Column(String(20), index=True)  # url, text, deepfake
    input_data = Column(Text)
    result = Column(Text)  # JSON string
    risk_level = Column(String(20))  # high, medium, low
    created_at = Column(DateTime, default=datetime.utcnow)
