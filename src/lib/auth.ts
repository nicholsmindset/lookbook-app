import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'
import InstagramProvider from 'next-auth/providers/instagram'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    InstagramProvider({
      clientId: process.env.INSTAGRAM_CLIENT_ID!,
      clientSecret: process.env.INSTAGRAM_CLIENT_SECRET!,
      scope: 'user_profile,user_media',
      authorization: {
        params: {
          scope: 'user_profile,user_media'
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token
        token.instagramId = profile?.id
        token.instagramUsername = profile?.username
      }
      return token
    },
    async session({ session, token, user }) {
      if (token) {
        session.accessToken = token.accessToken as string
        session.user.id = user.id
        session.user.instagramId = token.instagramId as string
        session.user.instagramUsername = token.instagramUsername as string
      }
      return session
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === 'instagram') {
        // Store Instagram data in user record
        await prisma.user.update({
          where: { id: user.id },
          data: {
            instagramId: profile?.id as string,
            instagramUsername: profile?.username as string,
            instagramToken: account.access_token,
          }
        })
      }
      return true
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'database',
  },
}