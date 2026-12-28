import {
  createElement, LayoutGrid, Cpu, History, Thermometer, Droplet, Zap, Sun, Moon,
  Maximize, Minimize, Orbit, Minus, Plus, PanelsTopLeft, RotateCw, Box, X, Sparkles, SquarePen,
  Lightbulb, Grid2x2, MoonStar, ArrowUpRight, Mic, Send, AirVent, Tv, LampDesk, DoorOpen, House,
  LogOut, Play, Square, Settings, AudioLines,
} from 'lucide'

const icons = {
  grid: LayoutGrid, devices: Cpu, history: History, settings: Settings, temp: Thermometer,
  drop: Droplet, power: Zap, sun: Sun, moon: Moon, expand: Maximize, shrink: Minimize,
  move: Orbit, minus: Minus, plus: Plus, top: PanelsTopLeft, rotate: RotateCw, box: Box,
  close: X, sparkles: Sparkles, newChat: SquarePen, bulb: Lightbulb, window: Grid2x2,
  sleep: MoonStar, arrow: ArrowUpRight, mic: Mic, send: Send, ac: AirVent, tv: Tv,
  lamp: LampDesk, door: DoorOpen, home: House, away: LogOut, play: Play, stop: Square,
  audio: AudioLines,
}
export const icon = name => createElement(icons[name], { width: 20, height: 20, 'stroke-width': 1.85, 'aria-hidden': true })
