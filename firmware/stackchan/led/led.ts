/**
 * M5Stick C3 LED Stub
 * 
 * M5Stack Stick C3 does NOT have RGB LED strips.
 * This is a no-op stub to prevent build errors when code references LEDs.
 * 
 * If you need LED functionality on M5Stick C3:
 * - The physical OLED screen can be used for simple face rendering
 * - No hardware RGB/LED strips are available
 */

// Stub implementation - does nothing
class LedStub {
  constructor(parameters) {
    // Ignore parameters - no LED hardware on M5Stick C3
  }
  
  on(_r: number, _g: number, _b: number, _duration?: number, _index?: number, _count?: number) {}
  off(_index?: number, _count?: number) {}
  blink(_r: number, _g: number, _b: number, _duration: number, _index?: number, _count?: number) {}
  rainbow(_index?: number, _count?: number) {}
  
  makeRGB(_r: number, _g: number, _b: number): number {
    return 0
  }
  
  makeHSB(_h: number, _s: number, _b: number): number {
    return 0
  }
  
  setPixel(_index: number, _color: number) {}
  fill(_color: number, _index: number, _count?: number) {}
  getPixel(_index: number): number {
    return 0
  }
  
  get length(): number {
    return 0  // No LEDs on M5Stick C3
  }
  
  get byteLength(): number {
    return 0
  }
}

export default LedStub
