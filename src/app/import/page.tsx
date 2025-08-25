'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { PhotoGrid } from '@/components/photos/photo-grid'
import { Button } from '@/components/ui/button'
import { SignInButton } from '@/components/auth/signin-button'
import { Camera, Download, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface InstagramPhoto {
  id: string
  media_url: string
  caption?: string
  media_type: string
  width?: number
  height?: number
}

export default function ImportPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [photos, setPhotos] = useState<InstagramPhoto[]>([])
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [imported, setImported] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/')
    }
  }, [status, router])

  const fetchInstagramPhotos = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/instagram/photos')
      const data = await response.json()
      
      if (response.ok) {
        setPhotos(data.photos || [])
      } else {
        alert(data.error || 'Failed to fetch Instagram photos')
      }
    } catch (error) {
      console.error('Error fetching Instagram photos:', error)
      alert('Failed to fetch Instagram photos')
    } finally {
      setLoading(false)
    }
  }

  const importSelectedPhotos = async () => {
    if (selectedPhotos.length === 0) {
      alert('Please select photos to import')
      return
    }

    setImporting(true)
    try {
      const response = await fetch('/api/instagram/photos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ photoIds: selectedPhotos }),
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert(`Successfully imported ${data.imported} photos!`)
        setImported(true)
        setSelectedPhotos([])
      } else {
        alert(data.error || 'Failed to import photos')
      }
    } catch (error) {
      console.error('Error importing photos:', error)
      alert('Failed to import photos')
    } finally {
      setImporting(false)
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
            Sign in to Import Photos
          </h2>
          <p className="text-gray-600 mb-6">
            Connect your Instagram account to start importing photos.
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
                  Back
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Import Instagram Photos</h1>
            </div>
            
            <SignInButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {photos.length === 0 ? (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Import Your Instagram Photos
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Load your Instagram photos to create beautiful lookbooks. We'll fetch your recent posts.
            </p>
            <Button 
              onClick={fetchInstagramPhotos} 
              disabled={loading}
              size="lg"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Loading Photos...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Load Instagram Photos
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Select Photos to Import
                </h2>
                <p className="text-gray-600">
                  {selectedPhotos.length} of {photos.length} photos selected
                </p>
              </div>
              
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={fetchInstagramPhotos}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Refresh'}
                </Button>
                
                <Button
                  onClick={importSelectedPhotos}
                  disabled={importing || selectedPhotos.length === 0}
                >
                  {importing ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Importing...
                    </>
                  ) : (
                    `Import ${selectedPhotos.length} Photo${selectedPhotos.length !== 1 ? 's' : ''}`
                  )}
                </Button>
              </div>
            </div>

            <PhotoGrid
              photos={photos.map(photo => ({
                id: photo.id,
                url: photo.media_url,
                caption: photo.caption,
                width: photo.width,
                height: photo.height,
              }))}
              selectedPhotos={selectedPhotos}
              onSelectionChange={setSelectedPhotos}
              selectable
            />

            {imported && (
              <div className="text-center py-8">
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 max-w-md mx-auto">
                  <h3 className="text-lg font-medium text-green-900 mb-2">
                    Photos Imported Successfully!
                  </h3>
                  <p className="text-green-700 mb-4">
                    Your photos are now ready to be used in lookbooks.
                  </p>
                  <Link href="/create">
                    <Button>
                      Create Lookbook
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}