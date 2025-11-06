'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { CompatibilityScore } from '@/components/gaming/compatibility-score'
import { 
  User, 
  Edit, 
  MessageCircle, 
  UserPlus, 
  Calendar, 
  Clock, 
  Gamepad2, 
  Trophy, 
  Users, 
  MapPin,
  Star,
  Settings,
  Share2,
  Flag
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface UserProfile {
  id: string
  display_name: string
  bio: string
  favorite_games: string[]
  skill_levels: Record<string, string>
  playstyle_preferences: string[]
  communication_preferences: string[]
  availability_timezone: string
  availability_hours: string[]
  looking_for: string[]
  avatar_url?: string
  created_at: string
  onboarding_completed: boolean
}

interface ProfileStats {
  teams_joined: number
  friends_count: number
  games_played: number
  hours_played: number
  achievements: string[]
}

export default function ProfilePage() {
  const { userId } = useParams()
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [stats, setStats] = useState<ProfileStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [isOwnProfile, setIsOwnProfile] = useState(false)
  const [compatibilityScore, setCompatibilityScore] = useState<number>(0)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user && userId) {
      setIsOwnProfile(user.id === userId)
      loadProfile()
      loadStats()
    }
  }, [user, userId])

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error loading profile:', error)
        toast.error('Failed to load profile')
        return
      }

      setProfile(data)
      
      // Calculate compatibility score if not own profile
      if (!isOwnProfile && data) {
        const score = await calculateCompatibility(data)
        setCompatibilityScore(score)
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      toast.error('Failed to load profile')
    }
  }

  const loadStats = async () => {
    try {
      if (!userId) return

      // Get teams joined count
      const { count: teamsCount } = await supabase
        .from('team_members')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', userId)

      // Get friends count (accepted friend requests)
      const { count: friendsCount } = await supabase
        .from('connection_requests')
        .select('*', { count: 'exact', head: true })
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .eq('request_type', 'friend')
        .eq('status', 'accepted')

      // Games played and hours from player_games table
      const { data: playerGames, error: pgError } = await supabase
        .from('player_games')
        .select('id, hours_played')
        .eq('profile_id', userId)

      if (pgError) {
        console.warn('Error loading player_games:', pgError)
      }

      const gamesPlayed = playerGames?.length || 0
      const hoursPlayed = (playerGames || []).reduce((sum, g: any) => sum + (g.hours_played || 0), 0)

      const realStats: ProfileStats = {
        teams_joined: teamsCount || 0,
        friends_count: friendsCount || 0,
        games_played: gamesPlayed,
        hours_played: hoursPlayed,
        achievements: []
      }
      
      setStats(realStats)
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateCompatibility = async (targetProfile: UserProfile): Promise<number> => {
    if (!user) return 0

    try {
      // Use server-side function if available
      const { data: rpcScore, error: rpcError } = await supabase.rpc('calculate_compatibility_score', {
        user1_id: user.id,
        user2_id: targetProfile.id
      })

      if (!rpcError && typeof rpcScore === 'number') {
        return Math.min(Math.max(rpcScore, 0), 100)
      }

      // Fallback heuristic based on shared preferences
      const { data: currentUserProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (!currentUserProfile) return 0

      let score = 0

      // Shared games weight
      const sharedGames = targetProfile.favorite_games?.filter(game =>
        (currentUserProfile as any).favorite_games?.includes(game)
      ) || []
      if (sharedGames.length > 0) {
        score += 40
      }

      // Playstyle
      const sharedPlaystyles = targetProfile.playstyle_preferences?.filter(style =>
        (currentUserProfile as any).playstyle_preferences?.includes(style)
      ) || []
      if (sharedPlaystyles.length > 0) {
        score += 30
      }

      // Communication
      const sharedComm = targetProfile.communication_preferences?.filter(comm =>
        (currentUserProfile as any).communication_preferences?.includes(comm)
      ) || []
      if (sharedComm.length > 0) {
        score += 20
      }

      // Timezone
      if (targetProfile.availability_timezone === (currentUserProfile as any).availability_timezone) {
        score += 10
      }

      return Math.min(Math.round(score), 100)
    } catch (error) {
      console.error('Error calculating compatibility:', error)
      // Conservative fallback
      return 60
    }
  }

  const handleSendFriendRequest = async () => {
    if (!user || !profile) return

    try {
      const { error } = await supabase
        .from('connection_requests')
        .insert({
          sender_id: user.id,
          receiver_id: profile.id,
          request_type: 'friend',
          status: 'pending',
          message: `Hi ${profile.display_name}! I'd like to connect with you for gaming.`
        })

      if (error) throw error

      toast.success('Friend request sent!')
    } catch (error) {
      console.error('Error sending friend request:', error)
      toast.error('Failed to send friend request')
    }
  }

  const handleStartChat = () => {
    // Navigate to chat with this user
    router.push(`/chat?user=${userId}`)
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gaming-surface rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-gaming-text-secondary" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Profile not found</h3>
          <p className="text-gaming-text-secondary mb-4">
            This user profile doesn't exist or is not available.
          </p>
          <Button variant="outline" onClick={() => router.back()}>
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gaming-dark">
      {/* Header */}
      <div className="border-b border-gaming-surface bg-gaming-surface/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="text-gaming-text-secondary hover:text-white"
            >
              ← Back
            </Button>
            
            <div className="flex items-center gap-2">
              {!isOwnProfile && (
                <>
                  <Button variant="outline" size="sm" onClick={handleStartChat}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Message
                  </Button>
                  <Button variant="gaming" size="sm" onClick={handleSendFriendRequest}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Friend
                  </Button>
                </>
              )}
              
              {isOwnProfile && (
                <Button variant="gaming" size="sm" onClick={() => router.push('/profile/edit')}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              )}
              
              <Button variant="ghost" size="sm">
                <Share2 className="h-4 w-4" />
              </Button>
              
              {!isOwnProfile && (
                <Button variant="ghost" size="sm">
                  <Flag className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <Card variant="gaming" className="p-6">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-gradient-to-r from-neon-blue to-neon-purple rounded-full flex items-center justify-center flex-shrink-0">
                  {profile.avatar_url ? (
                    <img 
                      src={profile.avatar_url} 
                      alt={profile.display_name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-12 w-12 text-white" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold text-white">{profile.display_name}</h1>
                    {!isOwnProfile && (
                      <CompatibilityScore score={compatibilityScore} size="sm" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gaming-text-secondary mb-4">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {profile.availability_timezone}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Joined {new Date(profile.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  
                  {profile.bio && (
                    <p className="text-gaming-text-secondary leading-relaxed">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Gaming Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Favorite Games */}
              <Card variant="gaming" className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Gamepad2 className="h-5 w-5 text-neon-blue" />
                  Favorite Games
                </h3>
                <div className="space-y-3">
                  {profile.favorite_games?.map((game) => (
                    <div key={game} className="flex items-center justify-between">
                      <span className="text-white">{game}</span>
                      {profile.skill_levels?.[game] && (
                        <Badge variant="outline" className="text-xs">
                          {profile.skill_levels[game]}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </Card>

              {/* Playstyle & Preferences */}
              <Card variant="gaming" className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-neon-purple" />
                  Playstyle
                </h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gaming-text-secondary mb-2">Preferences</h4>
                    <div className="flex flex-wrap gap-1">
                      {profile.playstyle_preferences?.map((style) => (
                        <Badge key={style} variant="secondary" className="text-xs">
                          {style}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gaming-text-secondary mb-2">Communication</h4>
                    <div className="flex flex-wrap gap-1">
                      {profile.communication_preferences?.map((comm) => (
                        <Badge key={comm} variant="outline" className="text-xs">
                          {comm}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Availability */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-neon-green" />
                Availability
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {profile.availability_hours?.map((hour) => (
                  <div key={hour} className="bg-gaming-surface/50 rounded-lg p-3 text-center">
                    <span className="text-sm text-white">{hour}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Looking For */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-neon-pink" />
                Looking For
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.looking_for?.map((item) => (
                  <Badge key={item} variant="gaming" className="text-sm">
                    {item}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-neon-yellow" />
                Stats
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gaming-text-secondary">Teams Joined</span>
                  <span className="text-white font-semibold">{stats?.teams_joined}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gaming-text-secondary">Friends</span>
                  <span className="text-white font-semibold">{stats?.friends_count}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gaming-text-secondary">Games Played</span>
                  <span className="text-white font-semibold">{stats?.games_played}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gaming-text-secondary">Hours Played</span>
                  <span className="text-white font-semibold">{stats?.hours_played}h</span>
                </div>
              </div>
            </Card>

            {/* Achievements */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-neon-green" />
                Achievements
              </h3>
              <div className="space-y-2">
                {stats?.achievements.map((achievement) => (
                  <div key={achievement} className="flex items-center gap-2 p-2 bg-gaming-surface/30 rounded-lg">
                    <Trophy className="h-4 w-4 text-neon-yellow" />
                    <span className="text-sm text-white">{achievement}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quick Actions */}
            {!isOwnProfile && (
              <Card variant="gaming" className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Button variant="gaming" className="w-full" onClick={handleSendFriendRequest}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Send Friend Request
                  </Button>
                  <Button variant="outline" className="w-full" onClick={handleStartChat}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Start Chat
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Users className="h-4 w-4 mr-2" />
                    Invite to Team
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}