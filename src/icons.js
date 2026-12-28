import {
  createElement, LayoutGrid, Cpu, History, Thermometer, Droplet, Zap, Sun, Moon,
  Maximize, Minimize, Orbit, Minus, Plus, PanelsTopLeft, RotateCw, Box, X, Sparkles, SquarePen,
  Lightbulb, Grid2x2, MoonStar, ArrowUpRight, Mic, Send, AirVent, Tv, LampDesk, DoorOpen, House,
  LogOut, Play, Square, Settings, AudioLines,
  Fan, Blinds, Plug, Footprints, Cctv, LockKeyhole, AlarmSmoke, Waves, ShieldAlert, DoorClosed,
  Workflow, FastForward, RotateCcw, Clock3, Trash2, CircleCheck, Bell, MapPin, SlidersHorizontal, CloudSun,
} from 'lucide'

const icons = {
  grid: LayoutGrid, devices: Cpu, history: History, settings: Settings, temp: Thermometer,
  drop: Droplet, power: Zap, sun: Sun, moon: Moon, expand: Maximize, shrink: Minimize,
  move: Orbit, minus: Minus, plus: Plus, top: PanelsTopLeft, rotate: RotateCw, box: Box,
  close: X, sparkles: Sparkles, newChat: SquarePen, bulb: Lightbulb, window: Grid2x2,
  sleep: MoonStar, arrow: ArrowUpRight, mic: Mic, send: Send, ac: AirVent, tv: Tv,
  lamp: LampDesk, door: DoorOpen, home: House, away: LogOut, play: Play, stop: Square,
  audio: AudioLines,
  fan: Fan, curtain: Blinds, plug: Plug, motion: Footprints, camera: Cctv, lock: LockKeyhole,
  smoke: AlarmSmoke, leak: Waves, alert: ShieldAlert, contact: DoorClosed, automation: Workflow,
  fast: FastForward, reset: RotateCcw, clock: Clock3, trash: Trash2, check: CircleCheck, bell: Bell,
  location: MapPin, sliders: SlidersHorizontal, weather: CloudSun,
}
export const icon = name => createElement(icons[name], { width: 20, height: 20, 'stroke-width': 1.85, 'aria-hidden': true })
