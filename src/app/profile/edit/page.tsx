'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { 
  Save, 
  X, 
  Plus, 
  Trash2, 
  User, 
  Gamepad2, 
  Users, 
  MessageCircle, 
  Clock, 
  MapPin,
  Star,
  Upload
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
}

const POPULAR_GAMES = [
  'Valorant', 'League of Legends', 'Counter-Strike 2', 'Overwatch 2',
  'Apex Legends', 'Rocket League', 'Fortnite', 'Call of Duty',
  'Dota 2', 'Rainbow Six Siege', 'Minecraft', 'World of Warcraft'
]

const SKILL_LEVELS = ['Beginner', 'Casual', 'Intermediate', 'Advanced', 'Expert', 'Professional']

const PLAYSTYLE_OPTIONS = [
  'Aggressive', 'Defensive', 'Strategic', 'Supportive', 'Leadership',
  'Team Player', 'Solo Carry', 'Flexible', 'Competitive', 'Casual'
]

const COMMUNICATION_OPTIONS = [
  'Voice Chat', 'Text Only', 'Discord', 'In-Game Voice', 'Quiet Player',
  'Callouts Only', 'Social Gamer', 'Serious Comms'
]

const LOOKING_FOR_OPTIONS = [
  'Casual Teammates', 'Competitive Team', 'Practice Partners', 'Tournament Team',
  'Coaching', 'Learning Group', 'Fun Games', 'Ranked Climbing'
]

const TIMEZONES = [
  'UTC-12', 'UTC-11', 'UTC-10', 'UTC-9', 'UTC-8', 'UTC-7', 'UTC-6',
  'UTC-5', 'UTC-4', 'UTC-3', 'UTC-2', 'UTC-1', 'UTC+0', 'UTC+1',
  'UTC+2', 'UTC+3', 'UTC+4', 'UTC+5', 'UTC+6', 'UTC+7', 'UTC+8',
  'UTC+9', 'UTC+10', 'UTC+11', 'UTC+12'
]

const AVAILABILITY_HOURS = [
  'Early Morning (6-9 AM)', 'Morning (9-12 PM)', 'Afternoon (12-6 PM)',
  'Evening (6-9 PM)', 'Night (9-12 AM)', 'Late Night (12-6 AM)',
  'Weekends Only', 'Weekdays Only', 'Flexible Schedule'
]

export default function EditProfilePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    display_name: '',
    bio: '',
    favorite_games: [],
    skill_levels: {},
    playstyle_preferences: [],
    communication_preferences: [],
    availability_timezone: 'UTC+0',
    availability_hours: [],
    looking_for: []
  })

  const [newGame, setNewGame] = useState('')
  const [showGameInput, setShowGameInput] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error('Error loading profile:', error)
        toast.error('Failed to load profile')
        return
      }

      if (data) {
        setProfile(data)
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!user) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: profile.display_name,
          bio: profile.bio,
          favorite_games: profile.favorite_games,
          skill_levels: profile.skill_levels,
          playstyle_preferences: profile.playstyle_preferences,
          communication_preferences: profile.communication_preferences,
          availability_timezone: profile.availability_timezone,
          availability_hours: profile.availability_hours,
          looking_for: profile.looking_for
        })
        .eq('id', user.id)

      if (error) throw error

      toast.success('Profile updated successfully!')
      router.push(`/profile/${user.id}`)
    } catch (error) {
      console.error('Error saving profile:', error)
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const addGame = (game: string) => {
    if (game && !profile.favorite_games.includes(game)) {
      setProfile(prev => ({
        ...prev,
        favorite_games: [...prev.favorite_games, game],
        skill_levels: { ...prev.skill_levels, [game]: 'Intermediate' }
      }))
    }
    setNewGame('')
    setShowGameInput(false)
  }

  const removeGame = (game: string) => {
    setProfile(prev => {
      const newSkillLevels = { ...prev.skill_levels }
      delete newSkillLevels[game]
      return {
        ...prev,
        favorite_games: prev.favorite_games.filter(g => g !== game),
        skill_levels: newSkillLevels
      }
    })
  }

  const updateSkillLevel = (game: string, level: string) => {
    setProfile(prev => ({
      ...prev,
      skill_levels: { ...prev.skill_levels, [game]: level }
    }))
  }

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item))
    } else {
      setter([...array, item])
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading profile..." />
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Edit Profile</h1>
              <p className="text-gaming-text-secondary">Update your gaming profile information</p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.back()}
                disabled={saving}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                variant="gaming"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Basic Information */}
          <Card variant="gaming" className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <User className="h-5 w-5 text-neon-blue" />
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="display_name" className="text-white">Display Name</Label>
                <Input
                  id="display_name"
                  value={profile.display_name}
                  onChange={(e) => setProfile(prev => ({ ...prev, display_name: e.target.value }))}
                  placeholder="Enter your display name"
                  className="mt-2"
                />
              </div>
              
              <div>
                <Label htmlFor="timezone" className="text-white">Timezone</Label>
                <select
                  id="timezone"
                  value={profile.availability_timezone}
                  onChange={(e) => setProfile(prev => ({ ...prev, availability_timezone: e.target.value }))}
                  className="mt-2 w-full bg-gaming-surface border border-gaming-border rounded-lg px-3 py-2 text-white"
                >
                  {TIMEZONES.map(tz => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="mt-6">
              <Label htmlFor="bio" className="text-white">Bio</Label>
              <Textarea
                id="bio"
                value={profile.bio}
                onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell others about yourself and your gaming interests..."
                className="mt-2"
                rows={4}
              />
            </div>
          </Card>

          {/* Gaming Information */}
          <Card variant="gaming" className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-neon-purple" />
              Gaming Information
            </h2>
            
            <div className="space-y-6">
              {/* Favorite Games */}
              <div>
                <Label className="text-white mb-3 block">Favorite Games</Label>
                <div className="space-y-4">
                  {profile.favorite_games.map((game) => (
                    <div key={game} className="flex items-center gap-4 p-3 bg-gaming-surface/30 rounded-lg">
                      <span className="text-white flex-1">{game}</span>
                      <select
                        value={profile.skill_levels[game] || 'Intermediate'}
                        onChange={(e) => updateSkillLevel(game, e.target.value)}
                        className="bg-gaming-surface border border-gaming-border rounded px-2 py-1 text-white text-sm"
                      >
                        {SKILL_LEVELS.map(level => (
                          <option key={level} value={level}>{level}</option>
                        ))}
                      </select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeGame(game)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  {showGameInput ? (
                    <div className="flex gap-2">
                      <Input
                        value={newGame}
                        onChange={(e) => setNewGame(e.target.value)}
                        placeholder="Enter game name"
                        onKeyPress={(e) => e.key === 'Enter' && addGame(newGame)}
                        className="flex-1"
                      />
                      <Button variant="gaming" size="sm" onClick={() => addGame(newGame)}>
                        Add
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setShowGameInput(false)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowGameInput(true)}
                        className="mb-3"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Custom Game
                      </Button>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {POPULAR_GAMES.filter(game => !profile.favorite_games.includes(game)).map((game) => (
                          <Button
                            key={game}
                            variant="outline"
                            size="sm"
                            onClick={() => addGame(game)}
                            className="text-xs"
                          >
                            {game}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Preferences */}
          <Card variant="gaming" className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Users className="h-5 w-5 text-neon-pink" />
              Preferences
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Playstyle */}
              <div>
                <Label className="text-white mb-3 block">Playstyle Preferences</Label>
                <div className="grid grid-cols-2 gap-2">
                  {PLAYSTYLE_OPTIONS.map((style) => (
                    <button
                      key={style}
                      onClick={() => toggleArrayItem(
                        profile.playstyle_preferences,
                        style,
                        (items) => setProfile(prev => ({ ...prev, playstyle_preferences: items }))
                      )}
                      className={`p-2 rounded-lg text-sm transition-colors ${
                        profile.playstyle_preferences.includes(style)
                          ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple/30'
                          : 'bg-gaming-surface/30 text-gaming-text-secondary hover:text-white'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Communication */}
              <div>
                <Label className="text-white mb-3 block">Communication Preferences</Label>
                <div className="grid grid-cols-2 gap-2">
                  {COMMUNICATION_OPTIONS.map((comm) => (
                    <button
                      key={comm}
                      onClick={() => toggleArrayItem(
                        profile.communication_preferences,
                        comm,
                        (items) => setProfile(prev => ({ ...prev, communication_preferences: items }))
                      )}
                      className={`p-2 rounded-lg text-sm transition-colors ${
                        profile.communication_preferences.includes(comm)
                          ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30'
                          : 'bg-gaming-surface/30 text-gaming-text-secondary hover:text-white'
                      }`}
                    >
                      {comm}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Availability & Goals */}
          <Card variant="gaming" className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Clock className="h-5 w-5 text-neon-green" />
              Availability & Goals
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Availability Hours */}
              <div>
                <Label className="text-white mb-3 block">Available Hours</Label>
                <div className="space-y-2">
                  {AVAILABILITY_HOURS.map((hour) => (
                    <button
                      key={hour}
                      onClick={() => toggleArrayItem(
                        profile.availability_hours,
                        hour,
                        (items) => setProfile(prev => ({ ...prev, availability_hours: items }))
                      )}
                      className={`w-full p-3 rounded-lg text-sm text-left transition-colors ${
                        profile.availability_hours.includes(hour)
                          ? 'bg-neon-green/20 text-neon-green border border-neon-green/30'
                          : 'bg-gaming-surface/30 text-gaming-text-secondary hover:text-white'
                      }`}
                    >
                      {hour}
                    </button>
                  ))}
                </div>
              </div>

              {/* Looking For */}
              <div>
                <Label className="text-white mb-3 block">What are you looking for?</Label>
                <div className="space-y-2">
                  {LOOKING_FOR_OPTIONS.map((item) => (
                    <button
                      key={item}
                      onClick={() => toggleArrayItem(
                        profile.looking_for,
                        item,
                        (items) => setProfile(prev => ({ ...prev, looking_for: items }))
                      )}
                      className={`w-full p-3 rounded-lg text-sm text-left transition-colors ${
                        profile.looking_for.includes(item)
                          ? 'bg-neon-pink/20 text-neon-pink border border-neon-pink/30'
                          : 'bg-gaming-surface/30 text-gaming-text-secondary hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              variant="gaming"
              size="lg"
              onClick={handleSave}
              disabled={saving}
              className="px-8"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save className="h-5 w-5 mr-2" />
              )}
              Save Profile
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}