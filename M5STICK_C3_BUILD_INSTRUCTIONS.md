# M5Stack Stick C3 Build Instructions

## Current Status
✅ **Code Modifications Complete** - All incompatible hardware removed  
✅ **Hardware Verification Passed** - 8/8 checks passed  
⏳ **Build Environment Setup Required** - Choose one option below

---

## Option A: GitHub Actions (Recommended - No Local Setup Needed)

### How It Works
1. Push this repository to GitHub
2. GitHub Actions automatically builds in cloud environment
3. Download build artifact and flash manually

### Steps

#### 1. Create Repository on GitHub
```bash
cd ~/stack-chan-clone
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

#### 2. Enable Workflow Permissions
Go to your repository → Settings → Actions → General → Workflow permissions  
✓ Allow GitHub Actions to create a Personal Access Token (write-all)

#### 3. Trigger Build Automatically
When you push code, workflow runs automatically at:
- `.github/workflows/build-m5stick-c3.yml`

#### 4. Download Build Artifact
After build completes (~5-10 minutes):
- Go to Actions tab → Latest workflow run → Artifacts
- Download `m5stick-c3-firmware-build.zip`

#### 5. Manual Flash (Alternative)
```bash
# Install esptool
pip install esptool

# Find device
esptool.py --list

# Flash (replace /dev/ttyUSB0 with your actual port)
esptool.py --port /dev/ttyUSB0 write_flash 0x1000 build/program.bin
```

---

## Option B: Local Setup (Requires sudo access)

### Prerequisites
- Linux system with sudo access
- Git, Node.js v20+, npm installed

### Step-by-Step Setup

#### 1. Install System Dependencies
```bash
sudo apt update
sudo apt install -y     build-essential     python3-dev     libgtk-3-dev     libglib2.0-0     libegl1-mesa     libgles2-mesa
```

#### 2. Navigate to Firmware Directory
```bash
cd ~/stack-chan-clone/firmware
```

#### 3. Install Dependencies
```bash
npm install --legacy-peer-deps
```

#### 4. Run Setup (Downloads Moddable SDK + ESP-IDF)
```bash
npm run setup --yes
```

**If pkexec fails**, try:
```bash
sudo npm run setup
```

#### 5. Build for M5Stick C3
```bash
export NODE_PATH=$(pwd)/node_modules
npm_config_target=esp32/m5stick_c3 npm run build
```

#### 6. Flash to Device (if connected via USB)
```bash
npm_config_target=esp32/m5stick_c3 npm run deploy
```

---

## File Structure

### Modified Files for M5Stick C3:
- `firmware/stackchan/main.ts` - Removed servo imports, defaults to NoneDriver
- `firmwork/stackchan/manifest.json` - Added esp32/m5stick_c3 platform config

### New Files Created:
- `firmware/stackchan/renderers-m5stick/renderer-simple-c3.ts` - 128×32 OLED renderer
- `firmware/stackchan/renderers-m5stick/renderer-small-c3.ts` - Compact version
- `firmware/stackchan/renderers-m5stick/manifest_renderer_c3.json` - Module manifest

### Hardware Removed:
- ❌ Servo drivers (RS30X, SCServo, PWM, Dynamixel)
- ❌ Gyroscope/IMU code
- ❌ RGB LED strip support  
- ❌ Camera/vision modules
- ❌ PIU dependencies

---

## Verification Results

All 8 hardware compatibility checks passed:
1. ✅ No servo driver imports in main.ts
2. ✅ No PIU references in manifest.json
3. ✅ OLED renderer uses 128×32 resolution
4. ✅ Serial pins correctly configured (disabled)
5. ✅ LED stub implemented (no RGB strips)
6. ✅ No gyroscope/IMU driver files
7. ✅ Driver defaults to 'none'
8. ✅ No camera/vision code found

---

## Next Steps

1. **Choose build method** (GitHub Actions recommended)
2. **Build firmware** using selected method
3. **Flash to M5Stick C3** device
4. **Test face rendering** on OLED display

For detailed verification report, see: `m5stick-c3-final-verification.txt`
