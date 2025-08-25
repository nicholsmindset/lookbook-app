'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { LookbookCard } from '@/components/lookbook/lookbook-card'
import { SignInButton } from '@/components/auth/signin-button'
import { Button } from '@/components/ui/button'
import { Plus, Camera, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Lookbook {
  id: string
  title: string
  description?: string
  slug: string
  coverPhotoUrl?: string
  createdAt: string
  isPublic: boolean
  user: {
    id: string
    username?: string
    name?: string
    image?: string
  }
  photos: Array<{
    photo: {
      id: string
      url: string
    }
  }>
  _count: {
    likes: number
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [lookbooks, setLookbooks] = useState<Lookbook[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/')
    } else if (status === 'authenticated') {
      fetchUserLookbooks()
    }
  }, [status, router])

  const fetchUserLookbooks = async () => {
    try {
      const response = await fetch(`/api/lookbooks?userId=${session?.user?.id}`)
      const data = await response.json()
      setLookbooks(data.lookbooks || [])
    } catch (error) {
      console.error('Error fetching user lookbooks:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Sign in to View Dashboard
          </h2>
          <p className="text-gray-600 mb-6">
            Connect your Instagram account to manage your lookbooks.
          </p>
          <SignInButton />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="mr-4">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
            </div>
            
            <div className="flex items-center gap-2">
              <Link href="/import">
                <Button variant="outline" size="sm">
                  Import Photos
                </Button>
              </Link>
              <Link href="/create">
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Create Lookbook
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              My Lookbooks ({lookbooks.length})
            </h2>
            <p className="text-gray-600">
              Manage and organize your outfit collections
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-md animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-4 space-y-3">
                  <div className="h-6 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : lookbooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lookbooks.map((lookbook) => (
              <LookbookCard key={lookbook.id} lookbook={lookbook} showUser={false} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              No Lookbooks Yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first lookbook to get started!
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/import">
                <Button variant="outline">
                  Import Photos First
                </Button>
              </Link>
              <Link href="/create">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Lookbook
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}