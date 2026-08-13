#!/bin/bash
# ============================================================
# VetMeds Livestock AI — Raspberry Pi 4 Setup Script
# ============================================================
# Run this ONCE on your Pi to set up the environment.
# Usage: bash pi_setup.sh
# ============================================================

set -e

echo "=============================================="
echo "  VetMeds Livestock AI — Pi 4 Setup"
echo "=============================================="

# 1. System dependencies (OpenCV headless needs these on Pi)
echo ""
echo "[1/4] Installing system dependencies..."
sudo apt-get update -qq
sudo apt-get install -y -qq \
    python3-venv \
    python3-pip \
    libatlas-base-dev \
    libhdf5-dev \
    libharfbuzz0b \
    liblapack-dev \
    libcblas-dev \
    libatlas3-base \
    v4l-utils \
    libglib2.0-0 \
    libgl1-mesa-glx \
    2>/dev/null || echo "  (Some packages may not be available — that's OK)"

# 2. Create Python virtual environment
echo ""
echo "[2/4] Creating Python virtual environment..."
python3 -m venv venv
source venv/bin/activate

# Check swap memory before installing large python libraries (like ultralytics/torch)
echo ""
echo "Checking swap memory for large package compilation..."
if command -v free &> /dev/null; then
    swap_total=$(free -m | awk '/Swap/ {print $2}')
    if [ -z "$swap_total" ] || [ "$swap_total" -lt 1000 ]; then
        echo "  ⚠️  WARNING: Swap space is low ($swap_total MB)."
        echo "     Installing ultralytics (YOLO) requires PyTorch, which may consume massive RAM."
        echo "     If installation freezes, increase swap space:"
        echo "       1. Edit /etc/dphys-swapfile and set CONF_SWAPSIZE=2048"
        echo "       2. run: sudo /etc/init.d/dphys-swapfile restart"
    else
        echo "  ✅ Swap memory is healthy ($swap_total MB)."
    fi
fi

# 3. Install Python packages
echo ""
echo "[3/4] Installing Python packages (this may take a while on Pi)..."
pip install --upgrade pip
pip install --no-cache-dir -r pi_requirements.txt

# 4. Verify camera
echo ""
echo "[4/4] Checking camera..."
if [ -e /dev/video0 ]; then
    echo "  ✅ Camera found at /dev/video0"
else
    echo "  ⚠️  No camera found at /dev/video0"
    echo "     Connect a USB webcam or enable the Pi Camera Module."
    echo "     Note: On Raspberry Pi OS Bookworm, the official camera uses libcamera."
    echo "           If you are using the official Pi Camera, you may need to run the"
    echo "           server with: libcamerify python pi_server.py"
fi

# Done
echo ""
echo "=============================================="
echo "  Setup complete!"
echo "=============================================="
echo ""
echo "  To start the server:"
echo "    source venv/bin/activate"
echo "    python pi_server.py"
echo ""
echo "  Or use the quick-start script:"
echo "    bash pi_run.sh"
echo ""
echo "  Then open http://$(hostname -I | awk '{print $1}'):5000"
echo "  on your laptop browser!"
echo "=============================================="
