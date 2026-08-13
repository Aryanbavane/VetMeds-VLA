#!/bin/bash
# ============================================================
# VetMeds Livestock AI — Quick Start
# ============================================================
# Usage: bash pi_run.sh
# ============================================================

# Check for CRLF (Windows) line endings and self-repair if needed
if grep -q $'\r' "$0" 2>/dev/null; then
    echo "⚠️ Windows line endings (CRLF) detected in script. Auto-repairing..."
    sed -i 's/\r$//' pi_setup.sh pi_run.sh 2>/dev/null
    echo "Fix applied! Please re-run the script: bash pi_run.sh"
    exit 0
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Activate virtual environment
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "Error: Virtual environment not found."
    echo "Run 'bash pi_setup.sh' first."
    exit 1
fi

# Check .env
if [ ! -f ".env" ]; then
    echo "Warning: .env file not found."
    echo "Create one with: GEMINI_API_KEY=your_key_here"
fi

# Start server
# Note: If you are using the official Raspberry Pi camera module on Bookworm,
# you may need to run the server with: libcamerify python pi_server.py
echo "Starting VetMeds server..."
python pi_server.py
