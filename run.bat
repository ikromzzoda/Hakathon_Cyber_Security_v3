@echo off
chcp 65001 >nul
echo.
echo  ================================================
echo   CyberShield - AI Threat Detection Platform
echo  ================================================
echo.
echo  [!] Make sure Ollama is running:
echo      ollama serve
echo      ollama run gemma3:4b
echo.

if not exist venv (
    echo  [*] Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo  [ERROR] Python not found. Install Python 3.10+
        pause
        exit /b 1
    )
    echo  [*] Installing dependencies...
    call venv\Scripts\activate
    pip install -r requirements.txt --quiet
) else (
    call venv\Scripts\activate
)

echo  [*] Starting server at http://localhost:8000
echo.
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
pause
