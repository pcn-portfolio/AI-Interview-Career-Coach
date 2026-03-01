import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from '@/lib/db';
import * as bcrypt from 'bcrypt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: string;
      experienceLevel: string;
    };
  }
  
  interface User {
    id: string;
    role: string;
    experienceLevel: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
    experienceLevel: string;
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          return null;
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          experienceLevel: user.experienceLevel,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
    signOut: '/login',
    error: '/login',
  },
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role || 'USER';
        token.experienceLevel = user.experienceLevel || 'MID';
      }
      
      // Handle Google OAuth - create user if not exists
      if (account?.provider === 'google' && user?.email) {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          });

          if (!existingUser) {
            const newUser = await prisma.user.create({
              data: {
                email: user.email,
                name: user.name,
                image: user.image,
                role: 'USER',
                experienceLevel: 'MID',
              },
            });
            token.id = newUser.id;
            token.role = newUser.role;
            token.experienceLevel = newUser.experienceLevel;
          } else {
            token.id = existingUser.id;
            token.role = existingUser.role;
            token.experienceLevel = existingUser.experienceLevel;
          }
        } catch (error) {
          console.error('Error handling Google OAuth:', error);
        }
      }

      // Update session if triggered
      if (trigger === 'update' && session) {
        token.name = session.name;
      }
      
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.experienceLevel = token.experienceLevel as string;
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      // Create user progress if it doesn't exist
      if (user.id) {
        try {
          const existingProgress = await prisma.userProgress.findUnique({
            where: { userId: user.id },
          });

          if (!existingProgress) {
            await prisma.userProgress.create({
              data: {
                userId: user.id,
                totalSessions: 0,
                totalQuestions: 0,
                averageScore: 0,
                streak: 0,
                longestStreak: 0,
              },
            });
          }
        } catch (error) {
          console.error('Error creating user progress:', error);
        }
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};
