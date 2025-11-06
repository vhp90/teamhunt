'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Users, 
  MessageCircle, 
  Trophy, 
  Target, 
  Crown,
  Bell,
  TrendingUp,
  Calendar,
  Gamepad2,
  UserPlus,
  Search,
  Plus,
  Settings,
  Star,
  Zap
} from 'lucide-react'
import { toast } from 'sonner'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { getDemoDashboardActivity, shouldShowDemoData } from '@/lib/demo-data'
import GlobalChat from '@/components/chat/GlobalChat'

interface DashboardStats {
  profileCompletion: number
  gamesAdded: number
  teamInvites: number
  matchesFound: number
  activeTeams: number
  friendRequests: number
}

interface RecentActivity {
  id: string
  type: 'team_invite' | 'friend_request' | 'match_found' | 'team_joined' | 'message'
  title: string
  description: string
  time: string
  icon: React.ComponentType<{ className?: string }>
}

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [checkingOnboarding, setCheckingOnboarding] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    profileCompletion: 0,
    gamesAdded: 0,
    teamInvites: 0,
    matchesFound: 0,
    activeTeams: 0,
    friendRequests: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loadingStats, setLoadingStats] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (user) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('onboarding_completed, display_name, favorite_games')
            .eq('id', user.id)
            .single()

          if (!profile || !profile.onboarding_completed) {
            router.push('/onboarding')
            return
          }

          // Load dashboard stats
          await loadDashboardStats()
        } catch (error) {
          console.error('Error checking onboarding status:', error)
          // If there's an error, assume onboarding is needed
          router.push('/onboarding')
          return
        }
      }
      setCheckingOnboarding(false)
    }

    if (user && !loading) {
      checkOnboardingStatus()
    }
  }, [user, loading, router])

  const loadDashboardStats = async () => {
    try {
      setLoadingStats(true)

      // Calculate profile completion
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single()

      let profileCompletion = 0
      if (profile) {
        const fields = ['display_name', 'bio', 'favorite_games', 'playstyle_preferences']
        const completedFields = fields.filter(field => profile[field] && profile[field] !== '')
        profileCompletion = Math.round((completedFields.length / fields.length) * 100)
      }

      // Get team invites count
      const { count: teamInvites } = await supabase
        .from('connection_requests')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user?.id)
        .eq('request_type', 'team_invite')
        .eq('status', 'pending')

      // Get friend requests count
      const { count: friendRequests } = await supabase
        .from('connection_requests')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user?.id)
        .eq('request_type', 'friend')
        .eq('status', 'pending')

      // Get active teams count
      const { count: activeTeams } = await supabase
        .from('team_members')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', user?.id)

      const realTeamInvites = teamInvites || 0
      const realFriendRequests = friendRequests || 0

      // Determine matches found via recommendations for the user's main game
      let matchesFound = 0
      try {
        const { data: playerGames } = await supabase
          .from('player_games')
          .select('game_id, is_main_game, hours_played')
          .eq('profile_id', user?.id)

        const targetGameId = (playerGames || []).find((g: any) => g.is_main_game)?.game_id
          || (playerGames && playerGames.length > 0 ? playerGames[0].game_id : null)

        if (targetGameId) {
          const { data: recs, error: recError } = await supabase.rpc('get_recommended_teammates', {
            user_id: user?.id,
            target_game_id: targetGameId,
            limit_count: 20
          })
          if (!recError && Array.isArray(recs)) {
            matchesFound = recs.length
          }
        }
      } catch (recErr) {
        console.warn('Error calculating matchesFound:', recErr)
      }

      setStats({
        profileCompletion,
        gamesAdded: profile?.favorite_games?.length || 0,
        teamInvites: realTeamInvites,
        matchesFound,
        activeTeams: activeTeams || 0,
        friendRequests: realFriendRequests
      })

      // Load recent activity from connection_requests
      const { data: recentRequests } = await supabase
        .from('connection_requests')
        .select(`
          id,
          request_type,
          message,
          created_at,
          sender_id,
          sender:profiles!sender_id(display_name),
          team:teams!team_id(name)
        `)
        .eq('receiver_id', user?.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(3)

      const realActivity = (recentRequests || []).map(request => {
        const timeAgo = new Date(request.created_at).toLocaleString()
        
        if (request.request_type === 'team_invite') {
          return {
            id: request.id,
            type: 'team_invite' as const,
            title: 'Team Invitation',
            description: `${(request.team as any)?.name || 'A team'} invited you to join`,
            time: timeAgo,
            icon: Crown
          }
        } else if (request.request_type === 'friend') {
          return {
            id: request.id,
            type: 'friend_request' as const,
            title: 'Friend Request',
            description: `${(request.sender as any)?.display_name || 'Someone'} sent you a friend request`,
            time: timeAgo,
            icon: Users
          }
        } else {
          return {
            id: request.id,
            type: 'team_invite' as const,
            title: 'Team Join Request',
            description: `${(request.sender as any)?.display_name || 'Someone'} wants to join your team`,
            time: timeAgo,
            icon: Target
          }
        }
      })

      // If user has no real activity, show demo activity to make the platform appear active
      if (shouldShowDemoData(realActivity.length + realTeamInvites + realFriendRequests)) {
        const demoActivity = getDemoDashboardActivity(user?.id || '')
        const formattedDemoActivity: RecentActivity[] = demoActivity.map(activity => {
          const timeAgo = new Date(activity.created_at).toLocaleString()
          
          if (activity.type === 'friend_request') {
            return {
              id: activity.id,
              type: 'friend_request',
              title: 'Friend Request',
              description: activity.message,
              time: timeAgo,
              icon: UserPlus
            }
          } else if (activity.type === 'team_invite') {
            return {
              id: activity.id,
              type: 'team_invite',
              title: 'Team Invitation',
              description: activity.message,
              time: timeAgo,
              icon: Crown
            }
          } else if (activity.type === 'message') {
            return {
              id: activity.id,
              type: 'message',
              title: 'New Message',
              description: activity.message,
              time: timeAgo,
              icon: MessageCircle
            }
          } else {
            return {
              id: activity.id,
              type: 'team_invite',
              title: 'Activity',
              description: activity.message,
              time: timeAgo,
              icon: Bell
            }
          }
        })

        setRecentActivity(formattedDemoActivity)
        
        // Also update stats to show demo data
        setStats(prevStats => ({
          ...prevStats,
          teamInvites: prevStats.teamInvites + 2, // Add demo team invites
          friendRequests: prevStats.friendRequests + 1 // Add demo friend request
        }))
      } else {
        setRecentActivity(realActivity)
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoadingStats(false)
    }
  }

  if (loading || checkingOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gaming-dark via-gaming-darker to-black flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your dashboard..." />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Welcome Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome back, {user.email?.split('@')[0]}!
            </h1>
            <p className="text-gaming-text-secondary">
              Ready to find your perfect gaming squad?
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <Badge variant="gaming" className="px-1.5 py-0.5 text-xs">
                {stats.teamInvites + stats.friendRequests}
              </Badge>
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link href="/discover">
            <Card className="bg-gaming-surface border-gaming-border hover:border-neon-blue/50 transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-neon-blue/20 rounded-lg flex items-center justify-center group-hover:bg-neon-blue/30 transition-colors">
                  <Search className="h-5 w-5 text-neon-blue" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Discover</h3>
                  <p className="text-sm text-gaming-text-secondary">Find teams</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/teams/create">
            <Card className="bg-gaming-surface border-gaming-border hover:border-neon-purple/50 transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-neon-purple/20 rounded-lg flex items-center justify-center group-hover:bg-neon-purple/30 transition-colors">
                  <Plus className="h-5 w-5 text-neon-purple" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Create Team</h3>
                  <p className="text-sm text-gaming-text-secondary">Start your squad</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/chat">
            <Card className="bg-gaming-surface border-gaming-border hover:border-neon-pink/50 transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-neon-pink/20 rounded-lg flex items-center justify-center group-hover:bg-neon-pink/30 transition-colors">
                  <MessageCircle className="h-5 w-5 text-neon-pink" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Messages</h3>
                  <p className="text-sm text-gaming-text-secondary">Chat with team</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/connections">
            <Card className="bg-gaming-surface border-gaming-border hover:border-neon-cyan/50 transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-neon-cyan/20 rounded-lg flex items-center justify-center group-hover:bg-neon-cyan/30 transition-colors">
                  <Users className="h-5 w-5 text-neon-cyan" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Connections</h3>
                  <p className="text-sm text-gaming-text-secondary">Manage requests</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stats Overview */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gaming-surface border-gaming-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <TrendingUp className="h-5 w-5 text-neon-blue" />
                  Your Gaming Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="space-y-2">
                        <div className="h-8 bg-gaming-border animate-pulse rounded" />
                        <div className="h-4 bg-gaming-border animate-pulse rounded" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gaming-border rounded-lg">
                      <div className="text-2xl font-bold text-neon-blue mb-1">
                        {stats.profileCompletion}%
                      </div>
                      <div className="text-sm text-gaming-text-secondary">Profile Complete</div>
                    </div>
                    
                    <div className="text-center p-4 bg-gaming-border rounded-lg">
                      <div className="text-2xl font-bold text-neon-purple mb-1">
                        {stats.gamesAdded}
                      </div>
                      <div className="text-sm text-gaming-text-secondary">Games Added</div>
                    </div>
                    
                    <div className="text-center p-4 bg-gaming-border rounded-lg">
                      <div className="text-2xl font-bold text-neon-pink mb-1">
                        {stats.activeTeams}
                      </div>
                      <div className="text-sm text-gaming-text-secondary">Active Teams</div>
                    </div>
                    
                    <div className="text-center p-4 bg-gaming-border rounded-lg">
                      <div className="text-2xl font-bold text-neon-cyan mb-1">
                        {stats.matchesFound}
                      </div>
                      <div className="text-sm text-gaming-text-secondary">Matches Found</div>
                    </div>
                    
                    <div className="text-center p-4 bg-gaming-border rounded-lg">
                      <div className="text-2xl font-bold text-neon-yellow mb-1">
                        {stats.teamInvites}
                      </div>
                      <div className="text-sm text-gaming-text-secondary">Team Invites</div>
                    </div>
                    
                    <div className="text-center p-4 bg-gaming-border rounded-lg">
                      <div className="text-2xl font-bold text-neon-green mb-1">
                        {stats.friendRequests}
                      </div>
                      <div className="text-sm text-gaming-text-secondary">Friend Requests</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Profile Completion */}
            {stats.profileCompletion < 100 && (
              <Card className="bg-gaming-surface border-gaming-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Star className="h-5 w-5 text-neon-yellow" />
                    Complete Your Profile
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gaming-text-secondary">Profile Completion</span>
                      <span className="text-neon-blue font-semibold">{stats.profileCompletion}%</span>
                    </div>
                    <div className="w-full bg-gaming-border rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-neon-blue to-neon-purple h-2 rounded-full transition-all duration-500"
                        style={{ width: `${stats.profileCompletion}%` }}
                      />
                    </div>
                    <Link href="/profile/edit">
                      <Button variant="gaming" className="w-full">
                        <Settings className="h-4 w-4 mr-2" />
                        Complete Profile
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Global Chat */}
            <GlobalChat />
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            <Card className="bg-gaming-surface border-gaming-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Zap className="h-5 w-5 text-neon-cyan" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gaming-text-secondary mx-auto mb-3" />
                      <p className="text-gaming-text-secondary">No recent activity</p>
                    </div>
                  ) : (
                    recentActivity.map((activity) => {
                      const Icon = activity.icon
                      return (
                        <div key={activity.id} className="flex items-start gap-3 p-3 bg-gaming-border rounded-lg">
                          <div className="w-8 h-8 bg-neon-blue/20 rounded-full flex items-center justify-center">
                            <Icon className="h-4 w-4 text-neon-blue" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white text-sm">{activity.title}</h4>
                            <p className="text-gaming-text-secondary text-sm">{activity.description}</p>
                            <p className="text-xs text-gaming-text-secondary mt-1">{activity.time}</p>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Pending Actions */}
            {(stats.teamInvites > 0 || stats.friendRequests > 0) && (
              <Card className="bg-gaming-surface border-gaming-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Bell className="h-5 w-5 text-neon-pink" />
                    Pending Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stats.teamInvites > 0 && (
                      <Link href="/connections">
                        <div className="flex items-center justify-between p-3 bg-gaming-border rounded-lg hover:bg-gaming-border/70 transition-colors cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Crown className="h-4 w-4 text-neon-purple" />
                            <span className="text-white">Team Invitations</span>
                          </div>
                          <Badge variant="gaming">{stats.teamInvites}</Badge>
                        </div>
                      </Link>
                    )}
                    
                    {stats.friendRequests > 0 && (
                      <Link href="/connections">
                        <div className="flex items-center justify-between p-3 bg-gaming-border rounded-lg hover:bg-gaming-border/70 transition-colors cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Users className="h-4 w-4 text-neon-blue" />
                            <span className="text-white">Friend Requests</span>
                          </div>
                          <Badge variant="gaming">{stats.friendRequests}</Badge>
                        </div>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}