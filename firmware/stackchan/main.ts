import config from 'mc/config'
import Modules from 'modules'
import { Robot, type Driver, type TTS, type Renderer } from 'robot'
// M5Stick C3: Only NoneDriver (no servos on this device)
import { NoneDriver } from 'none-driver'
import { TTS as LocalTTS } from 'tts-local'
import { TTS as RemoteTTS } from 'tts-remote'
import { TTS as VoiceVoxTTS } from 'tts-voicevox'
import { TTS as VoiceVoxWebTTS } from 'tts-voicevox-web'
import { TTS as ElevenLabsTTS } from 'tts-elevenlabs'
import { TTS as OpenAITTS } from 'tts-openai'
import defaultMod, { type StackchanMod } from 'default-mods/mod'
// M5Stick C3: Custom OLED renderers for 128x32 display
import { Renderer as M5StickRenderer } from 'renderer-m5stick/renderer-simple-c3'
import { Renderer as M5StickSmallRenderer } from 'renderer-m5stick/renderer-small-c3'
import { NetworkService } from 'network-service'
import Touch from 'touch'
import Microphone from 'microphone'
import Tone from 'tone'
import { asyncWait } from 'stackchan-util'
import loadPreferences from 'loadPreference'
import Led from 'led'

// wrapper button class for simulator
class SimButton {
  #button
  onChanged
  constructor(button) {
    const self = this
    this.#button = new button({
      onPush() {
        self.onChanged?.()
      },
    })
  }
  read() {
    return this.#button.read() ?? 1
  }
}

function createRobot() {
  // M5Stick C3: Only NoneDriver available (no servos/actuators)
  const drivers = new Map<string, new (param: unknown) => Driver>([
    ['none', NoneDriver],
  ])
  
  const ttsEngines = new Map<string, new (param: unknown) => TTS>([
    ['local', LocalTTS],
    ['remote', RemoteTTS],
    ['voicevox', VoiceVoxTTS],
    ['voicevox-web', VoiceVoxWebTTS],
    ['elevenlabs', ElevenLabsTTS],
    ['openai', OpenAITTS],
  ])
  
  const renderers = new Map<string, new (param: unknown) => Renderer>([
    // M5Stick C3 specific renderers for 128x32 OLED
    ['m5stick-c3', M5StickRenderer],
    ['m5stick-small', M5StickSmallRenderer],
  ])

  const errors: string[] = []

  // Servo Driver - defaults to NoneDriver on M5Stick C3
  const driverPrefs = loadPreferences('driver')
  const driverKey = driverPrefs.type ?? 'none'  // Changed from 'scservo' to 'none'
  const Driver = drivers.get(driverKey)

  if (!Driver) {
    errors.push(`type "${driverKey}" does not exist`)
    throw new Error(errors.join('\n'))
  }

  const driver = new Driver(driverPrefs)
  
  // TTS - defaults to remote on M5Stick C3 (saves local RAM)
  const ttsPrefs = loadPreferences('tts')
  const ttsKey = ttsPrefs.type ?? 'remote'  // Changed from 'local' to 'remote'
  const TTS = ttsEngines.get(ttsKey)

  if (!TTS) {
    errors.push(`type "${ttsKey}" does not exist`)
    throw new Error(errors.join('\n'))
  }

  // Renderer - defaults to m5stick-c3 on M5Stick C3
  const rendererPrefs = loadPreferences('renderer')
  const rendererKey = rendererPrefs.type ?? 'm5stick-c3'  // Changed from 'simple'
  const Renderer = renderers.get(rendererKey)

  if (!Renderer) {
    errors.push(`type "${rendererKey}" does not exist`)
    throw new Error(errors.join('\n'))
  }

  const renderer = new Renderer(rendererPrefs)
  const tts = new TTS(ttsPrefs)
  const button = globalThis.button
