'use client'

import { Suspense, useEffect } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Instagram, Camera } from 'lucide-react'

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  useEffect(() => {
    // Check if user is already signed in
    getSession().then((session) => {
      if (session) {
        router.push(callbackUrl)
      }
    })
  }, [router, callbackUrl])

  const handleSignIn = () => {
    signIn('instagram', { callbackUrl })
  }

  return (
    <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
      <div className="text-center mb-8">
        <Camera className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome to Lookbook
        </h2>
        <p className="text-gray-600">
          Connect your Instagram account to start creating beautiful lookbooks
        </p>
      </div>

      <Button
        onClick={handleSignIn}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3"
        size="lg"
      >
        <Instagram className="w-5 h-5 mr-3" />
        Continue with Instagram
      </Button>

      <div className="mt-6 text-center text-sm text-gray-500">
        <p>
          We&apos;ll only access your public photos to help you create lookbooks.
          Your privacy is important to us.
        </p>
      </div>
    </div>
  )
}

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Suspense fallback={<div>Loading...</div>}>
        <SignInForm />
      </Suspense>
    </div>
  )
}
export const dynamic = 'force-dynamic'
