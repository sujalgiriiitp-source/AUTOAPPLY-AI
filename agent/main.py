"""
AutoApply AI — Agent Engine
FastAPI microservice for AI-powered form filling

Endpoints:
  POST /agent/start          — Start form filling for a URL
  GET  /agent/status/{id}    — Check agent session status
  POST /agent/resize-photo   — Resize photo to exact KB
  GET  /health               — Health check
"""

import asyncio
import base64
import json
import time
import os
import sys
import uuid
from contextlib import asynccontextmanager

# Ensure agent/ directory is on sys.path so core/ submodules can import
# top-level modules (models, prompts, field_variants) when run as `python3 main.py`
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from models.schemas import (
    AgentStartRequest, AgentResponse, AgentStatus,
    FilledField, UnfilledField, SafetyResult,
    PhotoResizeRequest, PhotoResizeResponse, HealthResponse,
)
from core.browser import browser_manager
from core.analyzer import analyzer
from core.matcher import matcher
from core.filler import filler
from core.safety import safety_checker
from core.image_processor import image_processor

load_dotenv()

# Store active sessions in memory (use Redis in production)
sessions: dict = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle"""
    print("🤖 AutoApply AI Agent Engine starting...")
    await browser_manager.initialize()
    print("✅ Browser pool ready")
    yield
    print("🛑 Shutting down agent engine...")
    await browser_manager.close()


app = FastAPI(
    title="AutoApply AI Agent",
    description="Universal AI Application Agent — Form Filling Engine",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://autoapply.ai",
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ═══════════════════════════════════════
# MAIN AGENT ENDPOINT
# ═══════════════════════════════════════

@app.post("/agent/start", response_model=AgentResponse)
async def start_agent(request: AgentStartRequest):
    """
    Start the AI agent for a form URL.
    
    Pipeline:
    1. Safety check the URL
    2. Open page in headless browser
    3. Extract DOM / accessibility tree
    4. LLM analyzes form fields
    5. Match fields to user profile
    6. Fill form via Playwright
    7. Capture screenshot
    8. Return results
    """
    start_time = time.time()

    # Validate URL
    if not request.url.startswith(("http://", "https://")):
        raise HTTPException(400, "Invalid URL — must start with http:// or https://")

    session_id = request.session_id or str(uuid.uuid4())

    # Initialize session tracking
    sessions[session_id] = {"status": AgentStatus.SAFETY_CHECK}

    try:
        # ── Step 1: Safety Check ──
        sessions[session_id]["status"] = AgentStatus.SAFETY_CHECK
        safety_result = await safety_checker.check_url(request.url)

        if not safety_result.safe:
            return AgentResponse(
                session_id=session_id,
                status=AgentStatus.BLOCKED,
                safety=safety_result,
                error=f"URL blocked: {safety_result.verdict}",
                processing_time_ms=int((time.time() - start_time) * 1000),
            )

        # ── Step 2: Open Page ──
        sessions[session_id]["status"] = AgentStatus.NAVIGATING
        context, page = await browser_manager.open_page(request.url)

        try:
            # Get page title
            page_title = await page.title()

            # ── Step 3: Extract DOM ──
            sessions[session_id]["status"] = AgentStatus.ANALYSING
            accessibility_tree = await browser_manager.get_accessibility_snapshot(page)
            input_elements = await browser_manager.get_input_elements(page)

            if not input_elements:
                return AgentResponse(
                    session_id=session_id,
                    status=AgentStatus.FAILED,
                    form_title=page_title,
                    error="No form fields found on this page",
                    safety=safety_result,
                    processing_time_ms=int((time.time() - start_time) * 1000),
                )

            # ── Step 4: LLM Field Detection ──
            detected = await analyzer.analyze_fields(accessibility_tree, input_elements)
            fields = detected.get("fields", [])

            if not fields:
                # Use input_elements directly
                fields = [{
                    "index": el["index"],
                    "selector": f'#{el["id"]}' if el.get("id") else f'[name="{el["name"]}"]',
                    "label": el.get("label", f"Field {el['index']}"),
                    "type": "select" if el.get("tag") == "select" else
                            "textarea" if el.get("tag") == "textarea" else
                            el.get("type", "text"),
                    "required": el.get("required", False),
                    "options": [o.get("text", "") for o in el.get("options", [])],
                } for el in input_elements]

            # ── Step 5: Profile Matching ──
            sessions[session_id]["status"] = AgentStatus.MATCHING
            match_result = await matcher.match_fields(fields, request.user_profile)
            mappings = match_result.get("mappings", [])

            # ── Step 6: Fill Form ──
            sessions[session_id]["status"] = AgentStatus.FILLING
            fill_result = await filler.fill_form(page, mappings, input_elements)

            # ── Step 7: Screenshot ──
            sessions[session_id]["status"] = AgentStatus.CAPTURING
            # Allow images to load for screenshot
            await page.route("**/*.{png,jpg,jpeg,gif,svg,ico}", lambda route: route.fallback())
            await asyncio.sleep(1)
            screenshot_bytes = await browser_manager.take_screenshot(page)
            screenshot_b64 = base64.b64encode(screenshot_bytes).decode()

            # ── Step 8: Build Response ──
            filled_fields = [
                FilledField(
                    label=f["label"],
                    value=f["value"],
                    confidence=f["confidence"],
                    profile_key=f.get("profile_key"),
                )
                for f in fill_result["filled"]
            ]

            unfilled_fields = [
                UnfilledField(
                    field_label=f.get("field_label", f.get("label", "Unknown")),
                    reason=f.get("reason", "Could not fill"),
                    suggestion=f.get("suggestion"),
                )
                for f in match_result.get("unfillable", [])
            ]

            # Add failed fills to unfilled
            for f in fill_result["failed"]:
                unfilled_fields.append(
                    UnfilledField(
                        field_label=f.get("label", "Unknown"),
                        reason=f.get("reason", "Fill failed"),
                    )
                )

            total_fields = len(fields)
            filled_count = len(filled_fields)
            fill_pct = round(filled_count / total_fields * 100) if total_fields > 0 else 0

            sessions[session_id]["status"] = AgentStatus.READY

            return AgentResponse(
                session_id=session_id,
                status=AgentStatus.READY,
                form_title=page_title,
                fields_detected=total_fields,
                fields_filled=filled_count,
                fill_percentage=fill_pct,
                filled_fields=filled_fields,
                unfilled_fields=unfilled_fields,
                screenshot_base64=screenshot_b64,
                safety=safety_result,
                processing_time_ms=int((time.time() - start_time) * 1000),
            )

        finally:
            await context.close()

    except Exception as e:
        sessions[session_id]["status"] = AgentStatus.FAILED
        return AgentResponse(
            session_id=session_id,
            status=AgentStatus.FAILED,
            error=str(e)[:500],
            processing_time_ms=int((time.time() - start_time) * 1000),
        )


# ═══════════════════════════════════════
# STATUS ENDPOINT
# ═══════════════════════════════════════

@app.get("/agent/status/{session_id}")
async def get_agent_status(session_id: str):
    """Get the current status of an agent session"""
    if session_id in sessions:
        return {
            "session_id": session_id,
            "status": sessions[session_id].get("status", "unknown"),
        }
    return {"session_id": session_id, "status": "not_found"}


# ═══════════════════════════════════════
# PHOTO RESIZE ENDPOINT
# ═══════════════════════════════════════

@app.post("/agent/resize-photo", response_model=PhotoResizeResponse)
async def resize_photo(
    file: UploadFile = File(...),
    target_kb: int = Query(50, ge=5, le=500),
    max_width: int = Query(300, ge=50, le=1000),
    max_height: int = Query(400, ge=50, le=1000),
    format: str = Query("jpeg"),
):
    """Resize an uploaded photo to exact KB requirement"""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:  # 10MB max
        raise HTTPException(400, "Image too large (max 10MB)")

    try:
        result = image_processor.resize_photo(
            image_bytes=image_bytes,
            target_kb=target_kb,
            max_width=max_width,
            max_height=max_height,
            output_format=format,
        )
        return result
    except Exception as e:
        raise HTTPException(500, f"Image processing failed: {str(e)}")


# ═══════════════════════════════════════
# HEALTH CHECK
# ═══════════════════════════════════════

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse()


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("AGENT_PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
