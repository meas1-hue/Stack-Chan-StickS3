/**
 * M5Stick C3 Small Renderer - Ultra compact for very small displays
 * Optimized for 128x32 OLED with minimal memory footprint
 */

import { RendererBase } from 'renderer-base'

type FaceContext = {
  emotion: string | null
  eyes: {
    left: { open: number; gazeX?: number; gazeY?: number }
    right: { open: number; gazeX?: number; gazeY?: number }
  }
  mouth: { open: number }
}

export class M5StickSmallRenderer extends RendererBase {
  private eyeOpen = 0.7
  
  constructor(option) {
    super({ ...option, width: 128, height: 32 })
    
    // Minimal configuration for ultra-low memory usage
    this.blinkInterval = { min: 5000, max: 10000 }
    this.eyeOpenRange = { min: 0.2, max: 0.9 }
  }
  
  update(faceContext: FaceContext) {
    // Very simple emotion detection
    if (faceContext.emotion === 'SLEEPY') {
      this.eyeOpen = 0.25
    } else if (faceContext.emotion === 'HAPPY') {
      this.eyeOpen = 0.85
    } else if (faceContext.emotion === 'ANGRY') {
      this.eyeOpen = 0.4
    } else if (faceContext.emotion === 'SAD') {
      this.eyeOpen = 0.35
    } else {
      // Normal state - interpolate between min/max
      const target = (this.eyeOpenRange.min + this.eyeOpenRange.max) / 2
      this.eyeOpen = this.lerp(this.eyeOpen, target, 0.1)
    }
    
    this.drawFace(faceContext)
  }
  
  private drawFace(faceContext: FaceContext) {
    const eyeSize = this.eyeOpen * 3
    
    // Draw left eye (small circle)
    this.path.arc(40, 12, eyeSize, 0, 2 * Math.PI)
    
    // Draw right eye
    this.path.arc(88, 12, eyeSize, 0, 2 * Math.PI)
    
    // Simple mouth based on emotion
    if (faceContext.emotion === 'HAPPY') {
      this.path.arc(64, 18, 5, 0, Math.PI)
    } else if (faceContext.emotion === 'SAD') {
      this.path.arc(64, 18, 5, Math.PI, 0)
    } else {
      // Neutral - small horizontal line
      this.path.rect(62, 17, 4, 1)
    }
  }
  
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * Math.max(0, Math.min(1, t))
  }
}

export default M5StickSmallRenderer
