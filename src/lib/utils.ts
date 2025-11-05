import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const POPULAR_GAMES = [
  'Valorant', 'League of Legends', 'Counter-Strike 2', 'Overwatch 2',
  'Apex Legends', 'Rocket League', 'Fortnite', 'Call of Duty',
  'Dota 2', 'Rainbow Six Siege', 'Minecraft', 'World of Warcraft'
]

export function generateCompatibilityScore(): number {
  // Generate a random compatibility score between 60-100
  return Math.floor(Math.random() * 40) + 60
}