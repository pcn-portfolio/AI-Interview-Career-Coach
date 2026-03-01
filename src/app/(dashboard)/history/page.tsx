'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  History as HistoryIcon,
  Clock,
  Mic,
  ChevronRight,
  Calendar,
  Filter,
  Search,
  TrendingUp,
  AlertCircle,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { InterviewType, InterviewRole, SessionStatus } from '@/types';

interface Session {
  id: string;
  type: InterviewType;
  role: InterviewRole;
  level: string;
  status: SessionStatus;
  totalScore: number | null;
  startedAt: string;
  completedAt: string | null;
}

export default function HistoryPage() {
  const { data: session } = useSession();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | InterviewType>('all');

  useEffect(() => {
    const fetchSessions = async () => {
      if (!session?.user?.id) return;

      try {
        const res = await fetch('/api/user/sessions?limit=50');
        if (res.ok) {
          const data = await res.json();
          setSessions(data.sessions || []);
        }
      } catch (error) {
        console.error('Failed to fetch sessions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, [session]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getTypeLabel = (type: InterviewType) => {
    return type.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getRoleLabel = (role: InterviewRole) => {
    return role.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const filteredSessions = filter === 'all'
    ? sessions
    : sessions.filter((s) => s.type === filter);

  // Group sessions by date
  const groupedSessions = filteredSessions.reduce((groups, session) => {
    const date = formatDate(session.startedAt);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(session);
    return groups;
  }, {} as Record<string, Session[]>);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Interview History</h1>
            <p className="text-slate-500 mt-1">Review your past practice sessions</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
          <TabsList>
            <TabsTrigger value="all">All Sessions</TabsTrigger>
            <TabsTrigger value="TECHNICAL">Technical</TabsTrigger>
            <TabsTrigger value="BEHAVIORAL">Behavioral</TabsTrigger>
            <TabsTrigger value="SYSTEM_DESIGN">System Design</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-6">
            {sessions.length === 0 ? (
              <Card className="border-slate-200">
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HistoryIcon className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    No Sessions Yet
                  </h3>
                  <p className="text-slate-500 mb-6">
                    Your interview journey starts here! Start practicing to see your history.
                  </p>
                  <Link href="/interview/setup">
                    <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                      <Mic className="w-4 h-4 mr-2" />
                      Start Your First Interview
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-8">
                {Object.entries(groupedSessions).map(([date, dateSessions]) => (
                  <div key={date}>
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-medium text-slate-500">{date}</span>
                    </div>
                    <div className="space-y-3">
                      {dateSessions.map((sessionItem) => (
                        <Link
                          key={sessionItem.id}
                          href={`/interview/${sessionItem.id}`}
                        >
                          <Card className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                                    <Mic className="w-6 h-6 text-blue-600" />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h3 className="font-semibold text-slate-900">
                                        {getTypeLabel(sessionItem.type)} Interview
                                      </h3>
                                      {sessionItem.status === 'COMPLETED' && (
                                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                          Completed
                                        </Badge>
                                      )}
                                      {sessionItem.status === 'ABANDONED' && (
                                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                          Abandoned
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                                      <span>{getRoleLabel(sessionItem.role)}</span>
                                      <span>•</span>
                                      <span>{formatTime(sessionItem.startedAt)}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                {sessionItem.totalScore !== null ? (
                                  <div className={`px-3 py-1.5 rounded-lg ${getScoreColor(sessionItem.totalScore)}`}>
                                    <span className="text-lg font-bold">{Math.round(sessionItem.totalScore)}</span>
                                    <span className="text-sm ml-1">/ 100</span>
                                  </div>
                                ) : (
                                  <ChevronRight className="w-5 h-5 text-slate-400" />
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Summary Stats */}
        {sessions.length > 0 && (
          <Card className="border-slate-200 bg-gradient-to-r from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-slate-900">{sessions.length}</p>
                  <p className="text-sm text-slate-500">Total Sessions</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {sessions.filter(s => s.totalScore !== null).length > 0
                      ? Math.round(
                          sessions
                            .filter(s => s.totalScore !== null)
                            .reduce((sum, s) => sum + (s.totalScore ?? 0), 0) /
                          sessions.filter(s => s.totalScore !== null).length
                        )
                      : 0}
                  </p>
                  <p className="text-sm text-slate-500">Avg. Score</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {sessions.filter(s => s.status === 'COMPLETED').length}
                  </p>
                  <p className="text-sm text-slate-500">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
