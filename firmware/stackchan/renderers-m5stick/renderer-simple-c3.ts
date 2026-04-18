/**
 * M5Stick C3 Simple Renderer - Optimized for 128x32 OLED display
 * 
 * This renderer is designed specifically for the M5Stack Stick C3's
 * small monochrome OLED screen (128x32 pixels, I2C interface).
 */

import { RendererBase } from 'renderer-base'

// Define face context types
type FaceContext = {
  emotion: string | null
  eyes: {
    left: { open: number; gazeX?: number; gazeY?: number }
    right: { open: number; gazeX?: number; gazeY?: number }
  }
  mouth: { open: number }
}

export class M5StickRenderer extends RendererBase {
  private blinkTimer = 0
  private eyeOpenMin = 0.3
  private eyeOpenMax = 1.0
  
  constructor(option) {
    super({ ...option, width: 128, height: 32 })
    
    // Configure blinking behavior
    this.blinkInterval = { min: 4000, max: 8000 }
    this.eyeOpenRange = { min: 0.25, max: 0.95 }
    
    // Initial state - eyes open
    this.update({
      emotion: null,
      eyes: {
        left: { open: 1.0 },
        right: { open: 1.0 }
      },
      mouth: { open: 0.0 }
    })
  }
  
  /**
   * Update renderer with new face context
   */
  update(faceContext: FaceContext) {
    // Smooth blink animation
    if (faceContext.emotion === 'SLEEPY') {
      this.eyeOpenMin = 0.1
      this.eyeOpenMax = 0.3
    } else if (faceContext.emotion === 'ANGRY') {
      this.eyeOpenMin = 0.4
      this.eyeOpenMax = 0.7
    } else if (faceContext.emotion === 'HAPPY') {
      this.eyeOpenMin = 0.3
      this.eyeOpenMax = 0.95
    } else if (faceContext.emotion === 'SAD') {
      this.eyeOpenMin = 0.2
      this.eyeOpenMax = 0.6
    } else {
      // Normal state
      this.eyeOpenMin = 0.3
      this.eyeOpenMax = 0.95
    }
    
    // Apply emotion to mouth
    const mouthOpen = faceContext.mouth?.open ?? 0
    
    // Draw simple ASCII-style face on the small OLED
    this.drawFace(faceContext)
  }
  
  /**
   * Draw a simple emoticon face optimized for 128x32 display
   */
  private drawFace(faceContext: FaceContext) {
    const eyesOpen = (ctx: FaceContext, side: 'left' | 'right') => {
      return this.lerp(
        this.eyeOpenMin,
        this.eyeOpenMax,
        faceContext.eyes[side].open ?? 0.5
      )
    }
    
    // Use a simple character-based approach for the OLED
    // This is more efficient than drawing individual pixels
    
    const centerX = 64
    const centerY = 16
    
    // Get current emotion
    let mouthShape = '  -  '  // Neutral (horizontal line)
    
    if (faceContext.emotion === 'HAPPY') {
      mouthShape = '  )  '  // Smile
    } else if (faceContext.emotion === 'SAD') {
      mouthShape = "  (  "   // Frown
    } else if (faceContext.emotion === 'ANGRY') {
      mouthShape = '  =  '  // Flat line
    }
    
    // Draw using the PIU-compatible path API when available
    // Fall back to simple text drawing for basic OLED
    
    const drawFacePath = () => {
      // Left eye - oval shape based on openness
      this.path.arc(
        centerX - 20, centerY - 4,
        eyesOpen(faceContext, 'left') * 3.5, 
        0, 2 * Math.PI
      )
      
      // Right eye
      this.path.arc(
        centerX + 20, centerY - 4,
        eyesOpen(faceContext, 'right') * 3.5,
        0, 2 * Math.PI
      )
      
      // Mouth based on emotion
      if (faceContext.emotion === 'HAPPY') {
        this.path.arc(
          centerX, centerY + 8,
          6, 0, Math.PI
        )
      } else if (faceContext.emotion === 'SAD') {
        this.path.arc(
          centerX, centerY + 8,
          6, Math.PI, 0
        )
      } else {
        // Neutral - short horizontal line
        this.path.rect(centerX - 3, centerY + 6, 6, 1)
      }
    }
    
    drawFacePath()
  }
  
  /**
   * Linear interpolation helper
   */
  private lerp(min: number, max: number, t: number): number {
    return min + (max - min) * Math.max(0, Math.min(1, t))
  }
}

export default M5StickRenderer
