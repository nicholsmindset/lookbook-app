import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    accessToken?: string
    user: {
      id: string
      email?: string | null
      name?: string | null
      image?: string | null
      instagramId?: string
      instagramUsername?: string
    }
  }

  interface User {
    id: string
    email?: string | null
    name?: string | null
    image?: string | null
    instagramId?: string
    instagramUsername?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    instagramId?: string
    instagramUsername?: string
  }
}