'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { POPULAR_GAMES, generateCompatibilityScore } from '@/lib/utils'

export interface GameProfile {
  id: string
  game_name: string
  skill_level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  rank: string | null
  preferred_roles: string[]
}

export interface PlayerProfile {
  id: string
  display_name: string
  avatar_url: string | null
  games: GameProfile[]
  compatibility_score?: number
}

export interface Team {
  id: string
  name: string
  description: string | null
  game: string
  captain_id: string
  max_members: number
  member_count: number
  requirements: any
}

export function useGamingData() {
  const [players, setPlayers] = useState<PlayerProfile[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Mock data for demonstration (in real app, this would come from Supabase)
  const generateMockPlayers = (): PlayerProfile[] => {
    const mockPlayers: PlayerProfile[] = []
    const names = [
      'ShadowGamer', 'NeonStrike', 'CyberWolf', 'QuantumRage', 'VoidHunter',
      'ElectricAce', 'NightBlade', 'TechNinja', 'GlitchMaster', 'PixelWarrior'
    ]
    
    for (let i = 0; i < 10; i++) {
      const randomGames = POPULAR_GAMES.slice(0, Math.floor(Math.random() * 3) + 1)
      const games: GameProfile[] = randomGames.map(game => ({
        id: `game-${i}-${game}`,
        game_name: game,
        skill_level: ['beginner', 'intermediate', 'advanced', 'expert'][Math.floor(Math.random() * 4)] as any,
        rank: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'][Math.floor(Math.random() * 5)],
        preferred_roles: ['DPS', 'Tank', 'Support'].slice(0, Math.floor(Math.random() * 2) + 1)
      }))

      mockPlayers.push({
        id: `player-${i}`,
        display_name: names[i],
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${names[i]}`,
        games,
        compatibility_score: generateCompatibilityScore()
      })
    }
    
    return mockPlayers
  }

  const generateMockTeams = (): Team[] => {
    const teamNames = [
      'Cyber Legends', 'Neon Warriors', 'Quantum Squad', 'Digital Phantoms', 'Elite Gamers',
      'Shadow Hunters', 'Tech Titans', 'Pixel Masters', 'Void Runners', 'Electric Storm'
    ]
    
    return teamNames.map((name, i) => ({
      id: `team-${i}`,
      name,
      description: `Professional ${POPULAR_GAMES[i % POPULAR_GAMES.length]} team looking for skilled players`,
      game: POPULAR_GAMES[i % POPULAR_GAMES.length],
      captain_id: `player-${i}`,
      max_members: 5,
      member_count: Math.floor(Math.random() * 4) + 2,
      requirements: {
        min_skill: ['intermediate', 'advanced'][Math.floor(Math.random() * 2)],
        roles_needed: ['DPS', 'Support']
      }
    }))
  }

  const fetchPlayers = async (filters?: {
    game?: string
    skill_level?: string
    role?: string
  }) => {
    setLoading(true)
    setError(null)
    
    try {
      // Simulate API delay for realistic loading experience
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      let mockPlayers = generateMockPlayers()
      
      // Apply filters
      if (filters?.game) {
        mockPlayers = mockPlayers.filter(player => 
          player.games.some(game => game.game_name === filters.game)
        )
      }
      
      if (filters?.skill_level) {
        mockPlayers = mockPlayers.filter(player =>
          player.games.some(game => game.skill_level === filters.skill_level)
        )
      }
      
      setPlayers(mockPlayers)
    } catch (err) {
      setError('Failed to fetch players')
      console.error('Error fetching players:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchTeams = async (filters?: {
    game?: string
    has_openings?: boolean
  }) => {
    setLoading(true)
    setError(null)
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      let mockTeams = generateMockTeams()
      
      // Apply filters
      if (filters?.game) {
        mockTeams = mockTeams.filter(team => team.game === filters.game)
      }
      
      if (filters?.has_openings) {
        mockTeams = mockTeams.filter(team => team.member_count < team.max_members)
      }
      
      setTeams(mockTeams)
    } catch (err) {
      setError('Failed to fetch teams')
      console.error('Error fetching teams:', err)
    } finally {
      setLoading(false)
    }
  }

  return {
    players,
    teams,
    loading,
    error,
    fetchPlayers,
    fetchTeams,
  }
}