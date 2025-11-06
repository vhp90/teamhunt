'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Home, 
  Search, 
  Users, 
  MessageCircle, 
  User, 
  Settings, 
  LogOut,
  Plus,
  Bell,
  Menu,
  X,
  Crown,
  Gamepad2,
  Target
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  requiresAuth?: boolean
}

const baseNavItems: Omit<NavItem, 'badge'>[] = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: Home,
    requiresAuth: true
  },
  {
    href: '/discover',
    label: 'Discover',
    icon: Search
  },
  {
    href: '/connections',
    label: 'Connections',
    icon: Users,
    requiresAuth: true
  },
  {
    href: '/chat',
    label: 'Messages',
    icon: MessageCircle,
    requiresAuth: true
  }
]

export function MainNav() {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [connectionCount, setConnectionCount] = useState(0)
  const [notificationCount, setNotificationCount] = useState(0)

  // Fetch dynamic counts
  const fetchCounts = async () => {
    if (!user) return

    try {
      // First check if user has a profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()

      if (profileError || !profile) {
        // User doesn't have a profile yet, skip connection requests
        setConnectionCount(0)
        setNotificationCount(0)
        return
      }

      // Fetch friend requests count (incoming friend requests)
      const { count: friendRequestsCount, error: friendError } = await supabase
        .from('connection_requests')
        .select('id', { count: 'exact' })
        .eq('receiver_id', user.id)
        .eq('request_type', 'friend')
        .eq('status', 'pending')
        .limit(0)

      // Fetch team invites count (incoming team invitations)
      const { count: teamInvitesCount, error: teamInviteError } = await supabase
        .from('connection_requests')
        .select('id', { count: 'exact' })
        .eq('receiver_id', user.id)
        .eq('request_type', 'team_invite')
        .eq('status', 'pending')
        .limit(0)

      // Fetch team join requests count (requests to join teams you own)
      const { count: teamJoinRequestsCount, error: teamJoinError } = await supabase
        .from('connection_requests')
        .select('id', { count: 'exact' })
        .eq('receiver_id', user.id)
        .eq('request_type', 'team_join')
        .eq('status', 'pending')
        .limit(0)

      // Log errors but don't throw to prevent UI breaking
      if (friendError) console.warn('Error fetching friend requests:', friendError)
      if (teamInviteError) console.warn('Error fetching team invites:', teamInviteError)
      if (teamJoinError) console.warn('Error fetching team join requests:', teamJoinError)

      // Total connections count (friend requests + team invites + team join requests)
      const totalConnectionCount = (friendRequestsCount || 0) + (teamInvitesCount || 0) + (teamJoinRequestsCount || 0)
      setConnectionCount(totalConnectionCount)

      // For notifications, we'll use the same count for now
      // In the future, this could include other types of notifications
      setNotificationCount(totalConnectionCount)
    } catch (error) {
      console.error('Error fetching counts:', error)
      // Set counts to 0 on error to prevent UI issues
      setConnectionCount(0)
      setNotificationCount(0)
    }
  }

  // Fetch counts when user changes
  useEffect(() => {
    if (user) {
      fetchCounts()
      
      // Set up real-time subscriptions for live updates
      const connectionRequestsSubscription = supabase
        .channel('connection_requests_nav')
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'connection_requests',
            filter: `receiver_id=eq.${user.id}`
          }, 
          () => fetchCounts()
        )
        .subscribe()

      return () => {
        connectionRequestsSubscription.unsubscribe()
      }
    } else {
      setConnectionCount(0)
      setNotificationCount(0)
    }
  }, [user])

  // Create nav items with dynamic badges
  const mainNavItems: NavItem[] = baseNavItems.map(item => ({
    ...item,
    badge: item.href === '/connections' ? connectionCount : undefined
  }))

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      toast.success('Signed out successfully')
      router.push('/')
    } catch (error) {
      console.error('Error signing out:', error)
      toast.error('Failed to sign out')
    }
  }

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname.startsWith(href)
  }

  const filteredNavItems = mainNavItems.filter(item => 
    !item.requiresAuth || user
  )

  return (
    <nav className="sticky top-0 z-50 bg-gaming-dark/95 backdrop-blur-xl border-b border-gaming-surface">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-neon-purple to-neon-pink rounded-lg flex items-center justify-center">
              <Gamepad2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">TeamHunt</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={active ? 'gaming' : 'ghost'}
                    className={`relative ${active ? 'text-white' : 'text-gaming-text-secondary hover:text-white'}`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.label}
                    {item.badge && item.badge > 0 && (
                      <Badge variant="gaming" className="ml-2 px-1.5 py-0.5 text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              )
            })}
          </div>

          {/* User Menu / Auth Buttons */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            {user && (
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                {notificationCount > 0 && (
                  <Badge variant="gaming" className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs">
                    {notificationCount}
                  </Badge>
                )}
              </Button>
            )}

            {loading ? (
              <div className="w-8 h-8 bg-gaming-surface animate-pulse rounded-full" />
            ) : user ? (
              <div className="relative">
                <Button
                  variant="ghost"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <span className="hidden sm:block text-white">{user.email?.split('@')[0]}</span>
                </Button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 mt-2 w-48 bg-gaming-surface border border-gaming-border rounded-lg shadow-xl py-2"
                    >
                      <Link
                        href={`/profile/${user.id}`}
                        className="flex items-center gap-2 px-4 py-2 text-gaming-text-secondary hover:text-white hover:bg-gaming-surface/50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="h-4 w-4" />
                        View Profile
                      </Link>
                      
                      <Link
                        href="/profile/edit"
                        className="flex items-center gap-2 px-4 py-2 text-gaming-text-secondary hover:text-white hover:bg-gaming-surface/50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Settings className="h-4 w-4" />
                        Edit Profile
                      </Link>
                      
                      <div className="border-t border-gaming-border my-2" />
                      
                      <button
                        onClick={() => {
                          setUserMenuOpen(false)
                          handleSignOut()
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-gaming-surface/50 transition-colors w-full text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/auth/register">
                  <Button variant="gaming">Get Started</Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gaming-surface py-4"
            >
              <div className="space-y-2">
                {filteredNavItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.href)
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button
                        variant={active ? 'gaming' : 'ghost'}
                        className={`w-full justify-start ${active ? 'text-white' : 'text-gaming-text-secondary'}`}
                      >
                        <Icon className="h-4 w-4 mr-2" />
                        {item.label}
                        {item.badge && item.badge > 0 && (
                          <Badge variant="gaming" className="ml-auto px-1.5 py-0.5 text-xs">
                            {item.badge}
                          </Badge>
                        )}
                      </Button>
                    </Link>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Click outside to close menus */}
      {(userMenuOpen || mobileMenuOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setUserMenuOpen(false)
            setMobileMenuOpen(false)
          }}
        />
      )}
    </nav>
  )
}