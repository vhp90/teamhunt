'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { CompatibilityScore } from '@/components/gaming/compatibility-score'
import { 
  Search, 
  Filter, 
  Users, 
  User, 
  Gamepad2, 
  Trophy, 
  Clock,
  MapPin,
  Star,
  MessageCircle,
  UserPlus,
  ChevronDown,
  X
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface UserProfile {
  id: string
  email: string
  username?: string
  full_name?: string
  avatar_url?: string
  bio?: string
  discord_username?: string
  steam_id?: string
  created_at: string
  updated_at: string
}

interface Team {
  id: string
  name: string
  description: string
  game_id: string
  skill_level_min: number
  skill_level_max: number
  max_members: number
  current_members: number
  required_roles: string[]
  tags: string[]
  is_recruiting: boolean
  created_at: string
  owner_id: string
  owner_name?: string
}

type ViewMode = 'players' | 'teams'
type SortBy = 'compatibility' | 'recent' | 'skill' | 'activity'

const SKILL_LEVELS = ['Beginner', 'Casual', 'Intermediate', 'Advanced', 'Expert', 'Professional']

// Client-side fallback compatibility score helper
// Scoped at module level so it can be used by child components
const calculateCompatibilityScore = (player: UserProfile): number => {
  let score = 0
  const hasBio = !!player.bio
  const hasAvatar = !!player.avatar_url
  const hasDiscord = !!player.discord_username
  if (hasBio) score += 20
  if (hasAvatar) score += 10
  if (hasDiscord) score += 10
  if (player.username) score += 10
  if (player.full_name) score += 10
  return Math.min(score, 100)
}

export default function DiscoverPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [viewMode, setViewMode] = useState<ViewMode>('players')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('compatibility')
  const [showFilters, setShowFilters] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [players, setPlayers] = useState<UserProfile[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [filteredResults, setFilteredResults] = useState<UserProfile[] | Team[]>([])
  const [availableGames, setAvailableGames] = useState<string[]>([])
  
  // Filter states
  const [selectedGames, setSelectedGames] = useState<string[]>([])
  const [selectedSkillLevels, setSelectedSkillLevels] = useState<string[]>([])
  const [selectedTimezones, setSelectedTimezones] = useState<string[]>([])
  const [selectedLookingFor, setSelectedLookingFor] = useState<string[]>([])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    loadGames()
  }, [])

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user, viewMode])

  useEffect(() => {
    applyFilters()
  }, [searchQuery, selectedGames, selectedSkillLevels, selectedTimezones, selectedLookingFor, players, teams, viewMode, sortBy])

  const loadGames = async () => {
    try {
      const { data, error } = await supabase
        .from('games')
        .select('name')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      
      setAvailableGames(data?.map(game => game.name) || [])
    } catch (error) {
      console.error('Error loading games:', error)
      // Fallback to empty array if games can't be loaded
      setAvailableGames([])
    }
  }

  const loadData = async () => {
    setIsLoading(true)
    try {
      if (viewMode === 'players') {
        await loadPlayers()
      } else {
        await loadTeams()
      }
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load data')
    } finally {
      setIsLoading(false)
    }
  }

  const loadPlayers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user?.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading players:', error)
      return
    }

    // Attach compatibility scores via server-side RPC when possible
    const basePlayers = data || []
    if (user && basePlayers.length > 0) {
      const withScores = await Promise.all(
        basePlayers.map(async (p) => {
          try {
            const { data: rpcScore, error: rpcError } = await supabase.rpc('calculate_compatibility_score', {
              user1_id: user.id,
              user2_id: p.id
            })
            if (rpcError) {
              console.warn('RPC compatibility error for', p.id, rpcError?.message)
              return { ...p, compatibility_score: calculateCompatibilityScore(p) }
            }
            return { ...p, compatibility_score: typeof rpcScore === 'number' ? rpcScore : calculateCompatibilityScore(p) }
          } catch (e) {
            console.warn('Compatibility calc failed for', p.id, e)
            return { ...p, compatibility_score: calculateCompatibilityScore(p) }
          }
        })
      )
      setPlayers(withScores as any)
    } else {
      setPlayers(basePlayers)
    }
  }

  const loadTeams = async () => {
    const { data, error } = await supabase
      .from('teams')
      .select(`
        *,
        profiles!owner_id(username, full_name)
      `)
      .eq('is_recruiting', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading teams:', error)
      return
    }

    const teamsWithOwner = data?.map(team => ({
      ...team,
      owner_name: team.profiles?.username || team.profiles?.full_name || 'Unknown'
    })) || []

    setTeams(teamsWithOwner)
  }

  const applyFilters = () => {
    if (viewMode === 'players') {
      let results = [...players]

      // Apply search query
      if (searchQuery) {
        results = results.filter(player => (
          player.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          player.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          player.bio?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          player.discord_username?.toLowerCase().includes(searchQuery.toLowerCase())
        ))
      }

      // Apply sorting for players
      results.sort((a, b) => {
        switch (sortBy) {
          case 'recent':
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          case 'compatibility':
            // Prefer server-side score if present, fallback to local heuristic
            const scoreA = (a as any).compatibility_score ?? calculateCompatibilityScore(a)
            const scoreB = (b as any).compatibility_score ?? calculateCompatibilityScore(b)
            return (scoreB || 0) - (scoreA || 0)
          default:
            return 0
        }
      })

      setFilteredResults(results)
    } else {
      let results = [...teams]

      // Apply search query
      if (searchQuery) {
        results = results.filter(team => (
          team.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          team.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          team.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        ))
      }

      // Apply game filters
      if (selectedGames.length > 0) {
        results = results.filter(team => 
          team.tags?.some(tag => selectedGames.includes(tag))
        )
      }

      // Apply sorting for teams
      results.sort((a, b) => {
        switch (sortBy) {
          case 'recent':
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          default:
            return 0
        }
      })

      setFilteredResults(results)
    }
  }

  

  const handleSendRequest = async (targetUserId: string, type: 'friend' | 'team') => {
    if (!user) return

    try {
      // For player connections, send a friend request
      const { error } = await supabase
        .from('connection_requests')
        .insert({
          sender_id: user.id,
          receiver_id: targetUserId,
          request_type: 'friend',
          status: 'pending',
          message: `Hi! I'd like to connect with you for gaming.`
        })

      if (error) throw error

      toast.success('Friend request sent!')
    } catch (error) {
      console.error('Error sending request:', error)
      toast.error('Failed to send request')
    }
  }

  // Dedicated handler for team join requests
  const handleJoinTeam = async (team: Team) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('connection_requests')
        .insert({
          sender_id: user.id,
          receiver_id: team.owner_id,
          team_id: team.id,
          request_type: 'team_join',
          status: 'pending',
          message: `Hi! I'd love to join ${team.name}.`
        })

      if (error) throw error

      toast.success('Request sent')
    } catch (error) {
      console.error('Error sending team join request:', error)
      toast.error('Failed to send request')
    }
  }

  const handleStartChat = (targetUserId: string) => {
    router.push(`/chat?user=${targetUserId}`)
  }

  const toggleFilter = (filterArray: string[], setFilter: (arr: string[]) => void, value: string) => {
    if (filterArray.includes(value)) {
      setFilter(filterArray.filter(item => item !== value))
    } else {
      setFilter([...filterArray, value])
    }
  }

  const clearAllFilters = () => {
    setSelectedGames([])
    setSelectedSkillLevels([])
    setSelectedTimezones([])
    setSelectedLookingFor([])
    setSearchQuery('')
  }

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading discover page..." />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gaming-dark">
      {/* Header */}
      <div className="border-b border-gaming-surface bg-gaming-surface/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold font-heading text-white mb-2">Discover</h1>
              <p className="text-gaming-text-secondary">Find your perfect gaming partners and teams</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-gaming-surface rounded-lg p-1">
                <button
                  onClick={() => setViewMode('players')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'players'
                      ? 'bg-neon-blue text-white'
                      : 'text-gaming-text-secondary hover:text-white'
                  }`}
                >
                  <User className="h-4 w-4 mr-2 inline" />
                  Players
                </button>
                <button
                  onClick={() => setViewMode('teams')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'teams'
                      ? 'bg-neon-blue text-white'
                      : 'text-gaming-text-secondary hover:text-white'
                  }`}
                >
                  <Users className="h-4 w-4 mr-2 inline" />
                  Teams
                </button>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gaming-text-secondary" />
              <Input
                placeholder={`Search ${viewMode}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
                <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </Button>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="bg-gaming-surface border border-gaming-border rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="compatibility">Best Match</option>
                <option value="recent">Most Recent</option>
                <option value="activity">Most Active</option>
              </select>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-gaming-surface/50 rounded-lg border border-gaming-border"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Games Filter */}
                  <div>
                    <Label className="text-white font-medium mb-2 block">Games</Label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {availableGames.map((game) => (
                        <button
                          key={game}
                          onClick={() => toggleFilter(selectedGames, setSelectedGames, game)}
                          className={`w-full text-left px-2 py-1 rounded text-sm transition-colors ${
                            selectedGames.includes(game)
                              ? 'bg-neon-blue/20 text-neon-blue'
                              : 'text-gaming-text-secondary hover:text-white'
                          }`}
                        >
                          {game}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Skill Level Filter (Players only) */}
                  {viewMode === 'players' && (
                    <div>
                      <Label className="text-white font-medium mb-2 block">Skill Level</Label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {SKILL_LEVELS.map((level) => (
                          <button
                            key={level}
                            onClick={() => toggleFilter(selectedSkillLevels, setSelectedSkillLevels, level)}
                            className={`w-full text-left px-2 py-1 rounded text-sm transition-colors ${
                              selectedSkillLevels.includes(level)
                                ? 'bg-neon-purple/20 text-neon-purple'
                                : 'text-gaming-text-secondary hover:text-white'
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Looking For Filter */}
                  <div>
                    <Label className="text-white font-medium mb-2 block">
                      {viewMode === 'players' ? 'Looking For' : 'Roles Needed'}
                    </Label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {(viewMode === 'players' 
                        ? ['Casual Teammates', 'Competitive Team', 'Practice Partners', 'Tournament Team']
                        : ['DPS', 'Support', 'Tank', 'IGL', 'Entry Fragger', 'AWPer']
                      ).map((item) => (
                        <button
                          key={item}
                          onClick={() => toggleFilter(selectedLookingFor, setSelectedLookingFor, item)}
                          className={`w-full text-left px-2 py-1 rounded text-sm transition-colors ${
                            selectedLookingFor.includes(item)
                              ? 'bg-neon-pink/20 text-neon-pink'
                              : 'text-gaming-text-secondary hover:text-white'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clear Filters */}
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={clearAllFilters}
                      className="w-full"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear All
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Results */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gaming-text-secondary">
            Found {filteredResults.length} {viewMode} matching your criteria
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredResults.map((item, index) => (
              <motion.div
                key={viewMode === 'players' ? (item as UserProfile).id : (item as Team).id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                {viewMode === 'players' ? (
                  <PlayerCard 
                    player={item as UserProfile} 
                    onSendRequest={handleSendRequest}
                    onStartChat={handleStartChat}
                  />
                ) : (
                  <TeamCard 
                    team={item as Team} 
                    onJoinTeam={handleJoinTeam}
                  />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredResults.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gaming-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-gaming-text-secondary" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No results found</h3>
            <p className="text-gaming-text-secondary mb-4">
              Try adjusting your search criteria or filters
            </p>
            <Button variant="outline" onClick={clearAllFilters}>
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// Player Card Component
function PlayerCard({ 
  player, 
  onSendRequest,
  onStartChat
}: { 
  player: UserProfile
  onSendRequest: (userId: string, type: 'friend' | 'team') => void
  onStartChat: (userId: string) => void
}) {
  const compatibilityScore = (player as any).compatibility_score ?? calculateCompatibilityScore(player)

  return (
    <Card variant="gaming" className="p-6 h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-neon-blue to-neon-purple rounded-full flex items-center justify-center">
            <User className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">
              {player.username || player.full_name || 'Anonymous'}
            </h3>
            <p className="text-sm text-gaming-text-secondary">
              {player.discord_username ? `Discord: ${player.discord_username}` : 'No Discord'}
            </p>
          </div>
        </div>
        <CompatibilityScore score={compatibilityScore} size="sm" />
      </div>

      {player.bio && (
        <p className="text-sm text-gaming-text-secondary mb-4 line-clamp-2">
          {player.bio}
        </p>
      )}

      <div className="space-y-3 mb-4">
        <div>
          <Label className="text-xs text-gaming-text-secondary">Contact Info</Label>
          <div className="flex flex-wrap gap-1 mt-1">
            {player.discord_username && (
              <Badge variant="secondary" className="text-xs">
                Discord
              </Badge>
            )}
            {player.steam_id && (
              <Badge variant="secondary" className="text-xs">
                Steam
              </Badge>
            )}
            {player.email && (
              <Badge variant="secondary" className="text-xs">
                Email
              </Badge>
            )}
          </div>
        </div>

        <div>
          <Label className="text-xs text-gaming-text-secondary">Profile Status</Label>
          <div className="flex flex-wrap gap-1 mt-1">
            <Badge variant="outline" className="text-xs">
              {player.bio ? 'Complete Profile' : 'Basic Profile'}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="gaming"
          size="sm"
          className="flex-1"
          onClick={() => onSendRequest(player.id, 'friend')}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Connect
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onStartChat(player.id)}
        >
          <MessageCircle className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  )
}

// Team Card Component
function TeamCard({ 
  team, 
  onJoinTeam 
}: { 
  team: Team
  onJoinTeam: (team: Team) => void 
}) {
  return (
    <Card variant="gaming" className="p-6 h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-neon-purple to-neon-pink rounded-full flex items-center justify-center">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{team.name}</h3>
            <p className="text-sm text-gaming-text-secondary">
              Owner: {team.owner_name}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs">
          {team.current_members}/{team.max_members}
        </Badge>
      </div>

      {team.description && (
        <p className="text-sm text-gaming-text-secondary mb-4 line-clamp-2">
          {team.description}
        </p>
      )}

      <div className="space-y-3 mb-4">
        {team.tags && team.tags.length > 0 && (
          <div>
            <Label className="text-xs text-gaming-text-secondary">Tags</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {team.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  <Gamepad2 className="h-3 w-3 mr-1" />
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div>
          <Label className="text-xs text-gaming-text-secondary">Skill Range</Label>
          <Badge variant="outline" className="text-xs mt-1">
            <Trophy className="h-3 w-3 mr-1" />
            {team.skill_level_min} - {team.skill_level_max}
          </Badge>
        </div>

        {team.required_roles && team.required_roles.length > 0 && (
          <div>
            <Label className="text-xs text-gaming-text-secondary">Looking For</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {team.required_roles.slice(0, 3).map((role) => (
                <Badge key={role} variant="outline" className="text-xs">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          variant="gaming"
          size="sm"
          className="flex-1"
          onClick={() => onJoinTeam(team)}
        >
          <Users className="h-4 w-4 mr-2" />
          Join Team
        </Button>
        <a href={`/teams/${team.id}`} className="flex-0">
          <Button
            asChild
            variant="outline"
            size="sm"
          >
            <span className="flex items-center">
              <Star className="h-4 w-4 mr-2" />
              View Team
            </span>
          </Button>
        </a>
      </div>
    </Card>
  )
}