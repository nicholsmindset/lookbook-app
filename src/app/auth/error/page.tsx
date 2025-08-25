'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AlertTriangle, ArrowLeft } from 'lucide-react'

const errorMessages = {
  Configuration: 'There is a problem with the server configuration.',
  AccessDenied: 'You do not have permission to sign in.',
  Verification: 'The token has expired or has already been used.',
  Default: 'An error occurred during sign in.',
}

function ErrorContent() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error') as keyof typeof errorMessages
  
  const errorMessage = errorMessages[error] || errorMessages.Default

  return (
    <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
      <div className="text-center mb-8">
        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Authentication Error
        </h2>
        <p className="text-gray-600">
          {errorMessage}
        </p>
      </div>

      <div className="space-y-4">
        <Link href="/auth/signin">
          <Button className="w-full" size="lg">
            Try Again
          </Button>
        </Link>
        
        <Link href="/">
          <Button variant="outline" className="w-full" size="lg">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>

      {error && (
        <div className="mt-6 p-3 bg-gray-100 rounded text-sm text-gray-600">
          <strong>Error details:</strong> {error}
        </div>
      )}
    </div>
  )
}

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Suspense fallback={<div>Loading...</div>}>
        <ErrorContent />
      </Suspense>
    </div>
  )
}

// Force dynamic rendering
export const dynamic = 'force-dynamic'
