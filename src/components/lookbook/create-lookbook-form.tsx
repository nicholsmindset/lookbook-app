'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PhotoGrid } from '@/components/photos/photo-grid'
import { X } from 'lucide-react'

interface Photo {
  id: string
  url: string
  caption?: string
}

interface CreateLookbookFormProps {
  photos: Photo[]
  onSubmit: (data: {
    title: string
    description: string
    isPublic: boolean
    photoIds: string[]
    tags: Array<{ name: string; color: string }>
  }) => Promise<void>
  isLoading?: boolean
}

export function CreateLookbookForm({ photos, onSubmit, isLoading }: CreateLookbookFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([])
  const [tags, setTags] = useState<Array<{ name: string; color: string }>>([])
  const [newTag, setNewTag] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || selectedPhotos.length === 0) {
      alert('Please provide a title and select at least one photo')
      return
    }

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        isPublic,
        photoIds: selectedPhotos,
        tags
      })
    } catch (error) {
      console.error('Error creating lookbook:', error)
      alert('Failed to create lookbook. Please try again.')
    }
  }

  const addTag = () => {
    if (newTag.trim() && !tags.find(tag => tag.name === newTag.trim())) {
      setTags([...tags, { name: newTag.trim(), color: '#3B82F6' }])
      setNewTag('')
    }
  }

  const removeTag = (tagName: string) => {
    setTags(tags.filter(tag => tag.name !== tagName))
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Lookbook Title *
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="My Summer Outfits"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your lookbook..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center">
          <input
            id="isPublic"
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="isPublic" className="text-sm text-gray-700">
            Make this lookbook public
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag) => (
              <span
                key={tag.name}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {tag.name}
                <button
                  type="button"
                  onClick={() => removeTag(tag.name)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add a tag..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            />
            <Button type="button" onClick={addTag} variant="outline">
              Add Tag
            </Button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Select Photos * ({selectedPhotos.length} selected)
          </label>
          <PhotoGrid
            photos={photos}
            selectedPhotos={selectedPhotos}
            onSelectionChange={setSelectedPhotos}
            selectable
            className="max-h-96 overflow-y-auto"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={isLoading || !title.trim() || selectedPhotos.length === 0}
            className="flex-1"
          >
            {isLoading ? 'Creating...' : 'Create Lookbook'}
          </Button>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}