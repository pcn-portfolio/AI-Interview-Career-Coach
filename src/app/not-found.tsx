'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Home, Mic, Search } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-white p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <Card className="border-slate-200 shadow-xl text-center">
          <CardContent className="p-8">
            {/* Illustration */}
            <div className="relative mb-8">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full mx-auto flex items-center justify-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <Mic className="w-10 h-10 text-slate-300" />
                </div>
              </div>
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="absolute -top-2 -right-2 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center"
              >
                <Search className="w-4 h-4 text-red-500" />
              </motion.div>
            </div>

            {/* Content */}
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Interview Room Not Found
            </h1>
            <p className="text-slate-500 mb-8">
              Oops! The interview session you&apos;re looking for doesn&apos;t exist or has ended.
              It might have been deleted or the link might be incorrect.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                  <Home className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Button>
              </Link>
              <Link href="/interview/setup">
                <Button variant="outline" className="w-full">
                  <Mic className="w-4 h-4 mr-2" />
                  Start New Interview
                </Button>
              </Link>
            </div>

            {/* Help text */}
            <p className="text-xs text-slate-400 mt-8">
              If you believe this is an error, please contact support.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
