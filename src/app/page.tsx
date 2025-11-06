'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { CompatibilityScore } from '@/components/gaming/compatibility-score'
import { Gamepad2, Users, Trophy, Zap, ArrowRight, Star } from 'lucide-react'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    )
  }

  // Don't render landing page if user is logged in (redirect is in progress)
  if (user) {
    return null
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-gaming-dark via-gaming-darker to-black">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/20 via-neon-purple/20 to-neon-pink/20 animate-pulse" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-3xl animate-float-delayed" />
        </div>

        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-8"
            >
              <h1 className="text-5xl lg:text-7xl font-bold font-heading mb-6 bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink bg-clip-text text-transparent">
                TeamHunt
              </h1>
              <p className="text-xl lg:text-2xl text-gaming-text-secondary mb-8 leading-relaxed">
                Find your perfect gaming squad. Connect with players who match your style, 
                skill level, and gaming passion.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            >
              <Button size="lg" variant="gaming" className="group" asChild>
                <Link href="/auth/signup">
                  Start Hunting
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/login">
                  <Gamepad2 className="mr-2 h-5 w-5" />
                  Sign In
                </Link>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-2xl mx-auto"
            >
              {[
                { icon: Users, label: 'Active Players', value: '10K+' },
                { icon: Trophy, label: 'Teams Formed', value: '2.5K+' },
                { icon: Gamepad2, label: 'Games Supported', value: '50+' },
                { icon: Star, label: 'Success Rate', value: '94%' }
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                  className="text-center"
                >
                  <stat.icon className="h-8 w-8 mx-auto mb-2 text-neon-blue" />
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-gaming-text-secondary">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold font-heading mb-6 text-white">
              Level Up Your Gaming
            </h2>
            <p className="text-xl text-gaming-text-secondary max-w-2xl mx-auto">
              Advanced matchmaking algorithms connect you with compatible teammates 
              based on skill, playstyle, and personality.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: 'Smart Matching',
                description: 'AI-powered compatibility scoring finds your perfect gaming partners',
                colorClass: 'bg-neon-blue/20',
                hoverClass: 'group-hover:bg-neon-blue/30',
                textClass: 'text-neon-blue'
              },
              {
                icon: Users,
                title: 'Team Building',
                description: 'Create or join teams with structured roles and requirements',
                colorClass: 'bg-neon-purple/20',
                hoverClass: 'group-hover:bg-neon-purple/30',
                textClass: 'text-neon-purple'
              },
              {
                icon: Trophy,
                title: 'Skill Tracking',
                description: 'Comprehensive profiles showcase your gaming achievements',
                colorClass: 'bg-neon-pink/20',
                hoverClass: 'group-hover:bg-neon-pink/30',
                textClass: 'text-neon-pink'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <Card variant="gaming" className="h-full group hover:scale-105 transition-transform duration-300">
                  <div className="p-6">
                  <div className={`inline-flex p-3 rounded-lg ${feature.colorClass} mb-4 ${feature.hoverClass} transition-colors`}>
                      <feature.icon className={`h-6 w-6 ${feature.textClass}`} />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                    <p className="text-gaming-text-secondary">{feature.description}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section className="py-20 bg-gaming-darker/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold font-heading mb-6 text-white">
              See It In Action
            </h2>
            <p className="text-xl text-gaming-text-secondary max-w-2xl mx-auto">
              Experience our compatibility system and see how we match players
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <Card variant="gaming" className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-neon-blue to-neon-purple flex items-center justify-center">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">ShadowGamer</h3>
                      <p className="text-sm text-gaming-text-secondary">Valorant • Diamond</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gaming-text-secondary">Skill Match</span>
                      <div className="w-24 h-2 bg-gaming-surface rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: '92%' }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className="h-full bg-gradient-to-r from-neon-blue to-neon-purple"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gaming-text-secondary">Playstyle</span>
                      <div className="w-24 h-2 bg-gaming-surface rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: '87%' }}
                          transition={{ duration: 1, delay: 0.7 }}
                          className="h-full bg-gradient-to-r from-neon-purple to-neon-pink"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gaming-text-secondary">Schedule</span>
                      <div className="w-24 h-2 bg-gaming-surface rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: '95%' }}
                          transition={{ duration: 1, delay: 0.9 }}
                          className="h-full bg-gradient-to-r from-neon-pink to-neon-blue"
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <CompatibilityScore score={91} size="lg" className="mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-white mb-2">Perfect Match!</h3>
                <p className="text-gaming-text-secondary mb-6">
                  High compatibility across all metrics. This player would be an excellent teammate.
                </p>
                <Button variant="gaming" className="w-full">
                  Send Team Invite
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/10 via-neon-purple/10 to-neon-pink/10" />
        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl lg:text-5xl font-bold font-heading mb-6 text-white">
              Ready to Find Your Squad?
            </h2>
            <p className="text-xl text-gaming-text-secondary mb-8">
              Join thousands of gamers who have found their perfect teammates. 
              Your next victory is just a match away.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="gaming" className="group">
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
