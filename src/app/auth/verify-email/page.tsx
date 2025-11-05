'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, ArrowLeft } from 'lucide-react'

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gaming-dark via-gaming-darker to-black flex items-center justify-center p-4">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-green/10 rounded-full blur-3xl animate-float-delayed" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative w-full max-w-md"
      >
        <Card variant="gaming" className="backdrop-blur-xl">
          <CardHeader className="text-center">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex justify-center mb-4"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-neon-blue to-neon-green rounded-full flex items-center justify-center">
                <Mail className="h-8 w-8 text-white" />
              </div>
            </motion.div>
            <CardTitle className="text-2xl font-heading text-white">Check Your Email</CardTitle>
            <CardDescription className="text-gaming-text-secondary">
              We&apos;ve sent you a verification link to complete your registration
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 text-center">
            <div className="space-y-4">
              <p className="text-gaming-text-secondary">
                Click the verification link in your email to activate your account and start your gaming journey.
              </p>
              
              <div className="bg-gaming-surface/50 rounded-lg p-4 border border-neon-blue/20">
                <p className="text-sm text-gaming-text-secondary">
                  <strong className="text-white">Didn&apos;t receive the email?</strong>
                  <br />
                  Check your spam folder or try signing up again with a different email address.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Button variant="gaming" className="w-full" asChild>
                <Link href="/auth/login">
                  Continue to Sign In
                </Link>
              </Button>
              
              <Button variant="outline" className="w-full" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}