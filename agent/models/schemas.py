"""
AutoApply AI — Pydantic Models & Schemas
Request/response schemas for the AI agent API
"""

from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime


class AgentStatus(str, Enum):
    PROCESSING = "processing"
    SAFETY_CHECK = "safety_check"
    NAVIGATING = "navigating"
    ANALYSING = "analysing"
    MATCHING = "matching"
    FILLING = "filling"
    CAPTURING = "capturing"
    READY = "ready"
    FAILED = "failed"
    BLOCKED = "blocked"


class FilledField(BaseModel):
    label: str
    value: str
    confidence: float = Field(ge=0, le=1)
    profile_key: Optional[str] = None


class UnfilledField(BaseModel):
    field_label: str
    reason: str
    suggestion: Optional[str] = None


class SafetyResult(BaseModel):
    safe: bool
    score: int = Field(ge=0, le=100)
    verdict: str
    issues: List[str] = []


class AgentStartRequest(BaseModel):
    url: str
    user_profile: Dict[str, Any]
    session_id: str
    source: str = "web"  # web / whatsapp / extension / mobile


class AgentResponse(BaseModel):
    session_id: str
    status: AgentStatus
    form_title: Optional[str] = None
    fields_detected: int = 0
    fields_filled: int = 0
    fill_percentage: int = 0
    filled_fields: List[FilledField] = []
    unfilled_fields: List[UnfilledField] = []
    screenshot_base64: Optional[str] = None
    safety: Optional[SafetyResult] = None
    error: Optional[str] = None
    processing_time_ms: Optional[int] = None


class PhotoResizeRequest(BaseModel):
    target_kb: int = 20
    max_width: int = 300
    max_height: int = 400
    format: str = "jpeg"  # jpeg / png


class PhotoResizeResponse(BaseModel):
    original_size_kb: int
    final_size_kb: int
    width: int
    height: int
    format: str
    image_base64: str


class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "1.0.0"
    service: str = "autoapply-agent"
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
