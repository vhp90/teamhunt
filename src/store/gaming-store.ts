'use client'

import { create } from 'zustand'
import { PlayerProfile, Team } from '@/hooks/use-gaming-data'

interface GamingState {
  selectedGame: string | null
  searchFilters: {
    game?: string
    skill_level?: string
    role?: string
    has_openings?: boolean
  }
  favoriteTeams: string[]
  favoriteProfiles: string[]
  setSelectedGame: (game: string | null) => void
  setSearchFilters: (filters: Partial<GamingState['searchFilters']>) => void
  addFavoriteTeam: (teamId: string) => void
  removeFavoriteTeam: (teamId: string) => void
  addFavoriteProfile: (profileId: string) => void
  removeFavoriteProfile: (profileId: string) => void
  clearFilters: () => void
}

export const useGamingStore = create<GamingState>((set, get) => ({
  selectedGame: null,
  searchFilters: {},
  favoriteTeams: [],
  favoriteProfiles: [],
  
  setSelectedGame: (game) => set({ selectedGame: game }),
  
  setSearchFilters: (filters) => set((state) => ({
    searchFilters: { ...state.searchFilters, ...filters }
  })),
  
  addFavoriteTeam: (teamId) => set((state) => ({
    favoriteTeams: [...state.favoriteTeams, teamId]
  })),
  
  removeFavoriteTeam: (teamId) => set((state) => ({
    favoriteTeams: state.favoriteTeams.filter(id => id !== teamId)
  })),
  
  addFavoriteProfile: (profileId) => set((state) => ({
    favoriteProfiles: [...state.favoriteProfiles, profileId]
  })),
  
  removeFavoriteProfile: (profileId) => set((state) => ({
    favoriteProfiles: state.favoriteProfiles.filter(id => id !== profileId)
  })),
  
  clearFilters: () => set({ searchFilters: {} }),
}))