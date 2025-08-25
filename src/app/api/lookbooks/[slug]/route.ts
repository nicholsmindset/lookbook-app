import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const { slug } = params

    const lookbook = await prisma.lookbook.findUnique({
      where: { slug },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            image: true
          }
        },
        photos: {
          include: {
            photo: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        tags: true,
        _count: {
          select: {
            likes: true
          }
        }
      }
    })

    if (!lookbook) {
      return NextResponse.json({ error: 'Lookbook not found' }, { status: 404 })
    }

    // Check if user can view this lookbook
    if (!lookbook.isPublic && (!session || session.user.id !== lookbook.userId)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Check if user has liked this lookbook
    let isLiked = false
    if (session) {
      const like = await prisma.lookbookLike.findUnique({
        where: {
          userId_lookbookId: {
            userId: session.user.id,
            lookbookId: lookbook.id
          }
        }
      })
      isLiked = !!like
    }

    return NextResponse.json({ lookbook, isLiked })
  } catch (error) {
    console.error('Error fetching lookbook:', error)
    return NextResponse.json(
      { error: 'Failed to fetch lookbook' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = params
    const { title, description, isPublic, tags } = await request.json()

    const lookbook = await prisma.lookbook.findUnique({
      where: { slug },
      select: { id: true, userId: true }
    })

    if (!lookbook) {
      return NextResponse.json({ error: 'Lookbook not found' }, { status: 404 })
    }

    if (lookbook.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const updatedLookbook = await prisma.lookbook.update({
      where: { id: lookbook.id },
      data: {
        title,
        description,
        isPublic,
        ...(tags && {
          tags: {
            deleteMany: {},
            create: tags.map((tag: { name: string; color?: string }) => ({
              name: tag.name,
              color: tag.color || '#3B82F6'
            }))
          }
        })
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            image: true
          }
        },
        photos: {
          include: {
            photo: true
          }
        },
        tags: true,
        _count: {
          select: {
            likes: true
          }
        }
      }
    })

    return NextResponse.json({ lookbook: updatedLookbook })
  } catch (error) {
    console.error('Error updating lookbook:', error)
    return NextResponse.json(
      { error: 'Failed to update lookbook' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = params

    const lookbook = await prisma.lookbook.findUnique({
      where: { slug },
      select: { id: true, userId: true }
    })

    if (!lookbook) {
      return NextResponse.json({ error: 'Lookbook not found' }, { status: 404 })
    }

    if (lookbook.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    await prisma.lookbook.delete({
      where: { id: lookbook.id }
    })

    return NextResponse.json({ message: 'Lookbook deleted successfully' })
  } catch (error) {
    console.error('Error deleting lookbook:', error)
    return NextResponse.json(
      { error: 'Failed to delete lookbook' },
      { status: 500 }
    )
  }
}