# M5Stick C3 Port Plan for stack-chan

## Research Summary

### M5Stack Stick C3 Specifications
| Component | Specification |
|-----------|---------------|
| **MCU** | ESP32-C3 (RISC-V, single core) |
| **Clock Speed** | 160MHz max |
| **RAM** | ~512KB SRAM (no PSRAM on C3 chip itself) |
| **Flash** | 8MB - 16MB SPI Flash (varies by version) |
| **Wi-Fi/BT** | WiFi 4, Bluetooth 5.0 BLE only |
| **Display** | 0.96" OLED I2C (128x32 pixels, SSD1306) |
| **Sensors** | MPU6500/MPU9250 IMU on board |
| **GPIO Pins** | 18+ pins available |

### Current stack-chan Configuration Analysis
The repository already has configuration for `esp32/m5stack_cores3` in manifest.json:
- Driver type: dynamixel (panId=1, tiltId=2) 
- Serial TX/RX: pins 7/6
- TTS sample rate: 24000 Hz

### Critical Limitations for M5Stick C3

⚠️ **MAJOR ISSUES:**

1. **Memory Constraints** (Critical):
   - M5Stack C3 has ~512KB SRAM
   - stack-chan's default creation settings request: static=110592, chunk/heap/stack overheads
   - The current manifest for esp32/m5stack_core2 requests 442KB static alone!
   - Need to drastically reduce memory footprint

2. **No Physical Actuators** (Hardware Limitation):
   - M5Stick C3 is a stick, not a robot body
   - No servos, no actuators built-in
   - Need "none" driver or minimal GPIO usage

3. **Display Limitations**:
   - Small OLED: 128x32 pixels
   - I2C interface (not parallel display)
   - Simple monochrome display

4. **No PIU Hardware**:
   - PIU (Programmable Intelligent Unit) is a separate M5Stack module
   - Cannot use renderer-piu features

### Required Modifications

#### 1. Memory Configuration (manifest.json)
```json
{
  "creation": {
    "static": 64000,        // Reduce from 110592 to ~64KB
    "chunk": {"initial": 1024, "incremental": 256},  // More aggressive reduction
    "heap": {"initial": 256, "incremental": 32},     // Reduce heap
    "stack": 256,           // Reduce from 512
    "keys": {"available": 256}
  }
}
```

#### 2. Driver Configuration
Change to `none` driver or minimal GPIO usage for button/touch:
- M5Stick C3 has physical buttons (A, B) 
- Can use these instead of servo actuators

#### 3. Renderer Selection
Use simple-face renderer which should work with basic OLED display

#### 4. Pin Configuration for M5Stick C3
Based on standard M5Stick C3 pinout:
- Button A: GPIO 0 (BTN_A)
- Button B: GPIO 1 (BTN_B)  
- Touch: GPIO 26 (Touch sensor)
- I2C OLED: SDA=GPIO 21, SCL=GPIO 22

#### 5. Features to Disable/Modify
- ❌ Remove PIU-specific renderers
- ✅ Keep simple-face renderer
- ⚠️ Reduce TTS complexity (local TTS may be too heavy)
- ✅ Use remote TTS if WiFi available
- ⚠️ Disable complex effects

### Implementation Steps

1. **Update manifest.json** - Add M5Stick C3 specific platform config
2. **Create simplified driver** - For buttons/touch only
3. **Modify renderer** - Adapt for 128x32 OLED display  
4. **Adjust memory settings** - Critical for 512KB SRAM
5. **Test and validate** - Build and flash to device

### Files to Modify/Creatre

- `firmware/manifest.json` - Add esp32/m5stick_c3 platform config
- `firmware/stackchan/main.ts` - Update defaults for C3
- May need: `M5StickC3-driver.ts` (simplified)
- Use existing: `renderer-simple.ts` from renderers-piu
