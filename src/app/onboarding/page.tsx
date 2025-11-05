'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  ChevronLeft, 
  ChevronRight, 
  Gamepad2, 
  Trophy, 
  Users, 
  Clock,
  Check,
  Star
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface OnboardingData {
  displayName: string
  bio: string
  favoriteGames: string[]
  skillLevels: Record<string, string>
  playstyle: string[]
  communicationStyle: string[]
  availability: {
    timezone: string
    preferredHours: string[]
    weekdays: boolean
    weekends: boolean
  }
  lookingFor: string[]
}

const POPULAR_GAMES = [
  'Valorant', 'League of Legends', 'Counter-Strike 2', 'Overwatch 2',
  'Apex Legends', 'Rocket League', 'Fortnite', 'Call of Duty',
  'Dota 2', 'Rainbow Six Siege', 'Minecraft', 'Among Us',
  'Fall Guys', 'Destiny 2', 'World of Warcraft', 'Genshin Impact'
]

const SKILL_LEVELS = [
  'Beginner', 'Casual', 'Intermediate', 'Advanced', 'Expert', 'Professional'
]

const PLAYSTYLES = [
  'Competitive', 'Casual', 'Strategic', 'Aggressive', 'Supportive', 
  'Leadership', 'Team Player', 'Solo Carry', 'Flexible', 'Consistent'
]

const COMMUNICATION_STYLES = [
  'Voice Chat', 'Text Only', 'Quiet Player', 'Shot Caller', 
  'Positive Vibes', 'Serious Focus', 'Friendly Banter', 'Minimal Communication'
]

const LOOKING_FOR_OPTIONS = [
  'Casual Teammates', 'Competitive Team', 'Long-term Squad', 
  'Practice Partners', 'Tournament Team', 'Social Gaming', 'Coaching/Mentoring'
]

const TIMEZONES = [
  'UTC-8 (PST)', 'UTC-7 (MST)', 'UTC-6 (CST)', 'UTC-5 (EST)',
  'UTC+0 (GMT)', 'UTC+1 (CET)', 'UTC+8 (CST)', 'UTC+9 (JST)'
]

const TIME_SLOTS = [
  'Early Morning (6-9 AM)', 'Morning (9-12 PM)', 'Afternoon (12-6 PM)',
  'Evening (6-9 PM)', 'Night (9-12 AM)', 'Late Night (12-6 AM)'
]

export default function OnboardingPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [data, setData] = useState<OnboardingData>({
    displayName: '',
    bio: '',
    favoriteGames: [],
    skillLevels: {},
    playstyle: [],
    communicationStyle: [],
    availability: {
      timezone: '',
      preferredHours: [],
      weekdays: true,
      weekends: true
    },
    lookingFor: []
  })

  const totalSteps = 5
  const progress = ((currentStep + 1) / totalSteps) * 100

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleGameToggle = (game: string) => {
    setData(prev => ({
      ...prev,
      favoriteGames: prev.favoriteGames.includes(game)
        ? prev.favoriteGames.filter(g => g !== game)
        : [...prev.favoriteGames, game]
    }))
  }

  const handleSkillLevel = (game: string, level: string) => {
    setData(prev => ({
      ...prev,
      skillLevels: {
        ...prev.skillLevels,
        [game]: level
      }
    }))
  }

  const handleArrayToggle = (array: keyof Pick<OnboardingData, 'playstyle' | 'communicationStyle' | 'lookingFor'>, item: string) => {
    setData(prev => ({
      ...prev,
      [array]: prev[array].includes(item)
        ? prev[array].filter(i => i !== item)
        : [...prev[array], item]
    }))
  }

  const handleAvailabilityToggle = (timeSlot: string) => {
    setData(prev => ({
      ...prev,
      availability: {
        ...prev.availability,
        preferredHours: prev.availability.preferredHours.includes(timeSlot)
          ? prev.availability.preferredHours.filter(t => t !== timeSlot)
          : [...prev.availability.preferredHours, timeSlot]
      }
    }))
  }

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Please log in to complete onboarding')
      return
    }

    setIsSubmitting(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          display_name: data.displayName,
          bio: data.bio,
          favorite_games: data.favoriteGames,
          skill_levels: data.skillLevels,
          playstyle_preferences: data.playstyle,
          communication_preferences: data.communicationStyle,
          availability_timezone: data.availability.timezone,
          availability_hours: data.availability.preferredHours,
          availability_weekdays: data.availability.weekdays,
          availability_weekends: data.availability.weekends,
          looking_for: data.lookingFor,
          onboarding_completed: true,
          updated_at: new Date().toISOString()
        })

      if (error) throw error

      toast.success('Profile setup completed!')
      router.push('/dashboard')
    } catch (error) {
      console.error('Error saving profile:', error)
      toast.error('Failed to save profile. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return data.displayName.trim().length > 0
      case 1:
        return data.favoriteGames.length > 0
      case 2:
        return data.favoriteGames.every(game => data.skillLevels[game])
      case 3:
        return data.playstyle.length > 0 && data.communicationStyle.length > 0
      case 4:
        return data.availability.timezone && data.availability.preferredHours.length > 0 && data.lookingFor.length > 0
      default:
        return false
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <motion.div
            key="step-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <Users className="h-16 w-16 text-neon-blue mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">Welcome to TeamHunt!</h2>
              <p className="text-gaming-text-secondary">Let's set up your gaming profile</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="displayName" className="text-white">Display Name *</Label>
                <Input
                  id="displayName"
                  value={data.displayName}
                  onChange={(e) => setData(prev => ({ ...prev, displayName: e.target.value }))}
                  placeholder="Enter your gaming name"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="bio" className="text-white">Bio (Optional)</Label>
                <Textarea
                  id="bio"
                  value={data.bio}
                  onChange={(e) => setData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself and your gaming style..."
                  className="mt-1 min-h-[100px]"
                />
              </div>
            </div>
          </motion.div>
        )

      case 1:
        return (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <Gamepad2 className="h-16 w-16 text-neon-purple mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">Favorite Games</h2>
              <p className="text-gaming-text-secondary">Select the games you play most often</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {POPULAR_GAMES.map((game) => (
                <motion.button
                  key={game}
                  onClick={() => handleGameToggle(game)}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    data.favoriteGames.includes(game)
                      ? 'border-neon-blue bg-neon-blue/20 text-white'
                      : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-blue/50'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="text-sm font-medium">{game}</div>
                  {data.favoriteGames.includes(game) && (
                    <Check className="h-4 w-4 mx-auto mt-1 text-neon-blue" />
                  )}
                </motion.button>
              ))}
            </div>

            <p className="text-sm text-gaming-text-secondary text-center">
              Selected: {data.favoriteGames.length} games
            </p>
          </motion.div>
        )

      case 2:
        return (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <Trophy className="h-16 w-16 text-neon-pink mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">Skill Levels</h2>
              <p className="text-gaming-text-secondary">Rate your skill level for each selected game</p>
            </div>

            <div className="space-y-6">
              {data.favoriteGames.map((game) => (
                <div key={game} className="space-y-3">
                  <Label className="text-white font-medium">{game}</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {SKILL_LEVELS.map((level) => (
                      <button
                        key={level}
                        onClick={() => handleSkillLevel(game, level)}
                        className={`p-2 rounded-lg border transition-all duration-200 text-sm ${
                          data.skillLevels[game] === level
                            ? 'border-neon-purple bg-neon-purple/20 text-white'
                            : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-purple/50'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )

      case 3:
        return (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="text-center mb-8">
              <Star className="h-16 w-16 text-neon-green mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">Gaming Style</h2>
              <p className="text-gaming-text-secondary">Tell us about your playstyle and communication preferences</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-white font-medium mb-3 block">Playstyle Preferences</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {PLAYSTYLES.map((style) => (
                    <button
                      key={style}
                      onClick={() => handleArrayToggle('playstyle', style)}
                      className={`p-2 rounded-lg border transition-all duration-200 text-sm ${
                        data.playstyle.includes(style)
                          ? 'border-neon-blue bg-neon-blue/20 text-white'
                          : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-blue/50'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-white font-medium mb-3 block">Communication Style</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {COMMUNICATION_STYLES.map((style) => (
                    <button
                      key={style}
                      onClick={() => handleArrayToggle('communicationStyle', style)}
                      className={`p-2 rounded-lg border transition-all duration-200 text-sm ${
                        data.communicationStyle.includes(style)
                          ? 'border-neon-purple bg-neon-purple/20 text-white'
                          : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-purple/50'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )

      case 4:
        return (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="text-center mb-8">
              <Clock className="h-16 w-16 text-neon-blue mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">Availability &amp; Goals</h2>
              <p className="text-gaming-text-secondary">When do you play and what are you looking for?</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-white font-medium mb-3 block">Timezone</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {TIMEZONES.map((timezone) => (
                    <button
                      key={timezone}
                      onClick={() => setData(prev => ({ 
                        ...prev, 
                        availability: { ...prev.availability, timezone } 
                      }))}
                      className={`p-2 rounded-lg border transition-all duration-200 text-sm ${
                        data.availability.timezone === timezone
                          ? 'border-neon-green bg-neon-green/20 text-white'
                          : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-green/50'
                      }`}
                    >
                      {timezone}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-white font-medium mb-3 block">Preferred Gaming Hours</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {TIME_SLOTS.map((timeSlot) => (
                    <button
                      key={timeSlot}
                      onClick={() => handleAvailabilityToggle(timeSlot)}
                      className={`p-2 rounded-lg border transition-all duration-200 text-sm ${
                        data.availability.preferredHours.includes(timeSlot)
                          ? 'border-neon-blue bg-neon-blue/20 text-white'
                          : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-blue/50'
                      }`}
                    >
                      {timeSlot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-white font-medium mb-3 block">What are you looking for?</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {LOOKING_FOR_OPTIONS.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleArrayToggle('lookingFor', option)}
                      className={`p-2 rounded-lg border transition-all duration-200 text-sm ${
                        data.lookingFor.includes(option)
                          ? 'border-neon-purple bg-neon-purple/20 text-white'
                          : 'border-gaming-border bg-gaming-surface text-gaming-text-secondary hover:border-neon-purple/50'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gaming-dark">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Progress Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-white">Profile Setup</h1>
              <Badge variant="outline" className="text-gaming-text-secondary">
                Step {currentStep + 1} of {totalSteps}
              </Badge>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Main Content */}
          <Card variant="gaming" className="p-8">
            <AnimatePresence mode="wait">
              {renderStep()}
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gaming-border">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <div className="flex gap-2">
                {Array.from({ length: totalSteps }).map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index <= currentStep ? 'bg-neon-blue' : 'bg-gaming-surface'
                    }`}
                  />
                ))}
              </div>

              {currentStep === totalSteps - 1 ? (
                <Button
                  variant="gaming"
                  onClick={handleSubmit}
                  disabled={!canProceed() || isSubmitting}
                  className="flex items-center gap-2"
                >
                  {isSubmitting ? 'Saving...' : 'Complete Setup'}
                  <Check className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="gaming"
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}