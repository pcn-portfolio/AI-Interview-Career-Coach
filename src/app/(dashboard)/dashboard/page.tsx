'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  Mic,
  Trophy,
  Target,
  Clock,
  ChevronRight,
  Flame,
  Play,
  Calendar,
  BarChart3
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { InterviewType, InterviewRole } from '@/types';

interface UserProgress {
  totalSessions: number;
  totalQuestions: number;
  averageScore: number;
  streak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
}

interface RecentSession {
  id: string;
  type: InterviewType;
  role: InterviewRole;
  totalScore: number | null;
  startedAt: string;
  completedAt: string | null;
}

interface ScoreData {
  date: string;
  score: number;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [scoreHistory, setScoreHistory] = useState<ScoreData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progressRes, sessionsRes] = await Promise.all([
          fetch('/api/user/progress'),
          fetch('/api/user/sessions?limit=5'),
        ]);

        if (progressRes.ok) {
          const data = await progressRes.json();
          setProgress(data);
        }

        if (sessionsRes.ok) {
          const data = await sessionsRes.json();
          setRecentSessions(data.sessions || []);
          setScoreHistory(data.scoreHistory || []);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.user?.id) {
      fetchData();
    }
  }, [session]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getTypeLabel = (type: InterviewType) => {
    return type.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getRoleLabel = (role: InterviewRole) => {
    return role.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-500';
    if (score >= 60) return 'from-yellow-500 to-amber-500';
    return 'from-red-500 to-rose-500';
  };

  // Sample data for chart if no data exists
  const chartData = scoreHistory.length > 0 
    ? scoreHistory.map(item => ({
        date: formatDate(item.date),
        score: Math.round(item.score),
      }))
    : [
        { date: 'Week 1', score: 65 },
        { date: 'Week 2', score: 70 },
        { date: 'Week 3', score: 68 },
        { date: 'Week 4', score: 75 },
        { date: 'Week 5', score: 78 },
      ];

  const stats = [
    {
      title: 'Total Sessions',
      value: progress?.totalSessions ?? 0,
      icon: Mic,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Average Score',
      value: progress?.averageScore ? Math.round(progress.averageScore) : 0,
      suffix: '%',
      icon: Target,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Current Streak',
      value: progress?.streak ?? 0,
      suffix: ' days',
      icon: Flame,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Questions Answered',
      value: progress?.totalQuestions ?? 0,
      icon: Trophy,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const suggestedSessions = [
    {
      type: InterviewType.BEHAVIORAL,
      role: InterviewRole.GENERAL,
      title: 'Behavioral Interview',
      description: 'Practice common behavioral questions',
      color: 'from-purple-500 to-pink-500',
    },
    {
      type: InterviewType.TECHNICAL,
      role: InterviewRole.FULLSTACK,
      title: 'Technical Interview',
      description: 'Full-stack coding challenges',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      type: InterviewType.SYSTEM_DESIGN,
      role: InterviewRole.BACKEND,
      title: 'System Design',
      description: 'Architecture and scalability',
      color: 'from-green-500 to-emerald-500',
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-slate-200 rounded-2xl animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 bg-slate-200 rounded-2xl animate-pulse" />
          <div className="h-80 bg-slate-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Welcome Card */}
      <motion.div variants={item}>
        <Card className="border-0 bg-gradient-to-r from-blue-600 to-cyan-600 text-white overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                  Welcome back, {session?.user?.name?.split(' ')[0] || 'there'}!
                </h1>
                <p className="text-blue-100">
                  {progress?.totalSessions === 0
                    ? "Ready to start your interview journey? Let's practice!"
                    : `You've completed ${progress?.totalSessions ?? 0} interview sessions. Keep up the great work!`}
                </p>
              </div>
              <Link href="/interview/setup">
                <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50">
                  <Play className="w-4 h-4 mr-2" />
                  Start Interview
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={stat.title} className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stat.value}{stat.suffix || ''}
                  </p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Progress Chart */}
        <motion.div variants={item}>
          <Card className="border-slate-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Score Progress
                  </CardTitle>
                  <CardDescription>Your performance over time</CardDescription>
                </div>
                <Badge variant="outline" className="text-blue-600 border-blue-200">
                  <BarChart3 className="w-3 h-3 mr-1" />
                  Last 5 sessions
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="url(#scoreGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Suggested Sessions */}
        <motion.div variants={item}>
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                Recommended Practice
              </CardTitle>
              <CardDescription>Based on your goals and history</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestedSessions.map((session) => (
                <Link
                  key={`${session.type}-${session.role}`}
                  href={`/interview/setup?type=${session.type}&role=${session.role}`}
                >
                  <Card className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 bg-gradient-to-br ${session.color} rounded-lg flex items-center justify-center`}>
                            <Mic className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{session.title}</p>
                            <p className="text-sm text-slate-500">{session.description}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Sessions */}
      <motion.div variants={item}>
        <Card className="border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-600" />
                  Recent Sessions
                </CardTitle>
                <CardDescription>Your latest interview practice sessions</CardDescription>
              </div>
              <Link href="/history">
                <Button variant="ghost" size="sm">
                  View all
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentSessions.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500 mb-4">No interview sessions yet</p>
                <Link href="/interview/setup">
                  <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                    Start Your First Interview
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSessions.map((session) => (
                  <Link
                    key={session.id}
                    href={`/interview/${session.id}`}
                  >
                    <Card className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                              <Mic className="w-6 h-6 text-slate-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">
                                {getTypeLabel(session.type)} Interview
                              </p>
                              <div className="flex items-center gap-2 text-sm text-slate-500">
                                <span>{getRoleLabel(session.role)}</span>
                                <span>•</span>
                                <span>{formatDate(session.startedAt)}</span>
                              </div>
                            </div>
                          </div>
                          {session.totalScore !== null && (
                            <div className="text-right">
                              <div className={`text-2xl font-bold ${getScoreColor(session.totalScore)}`}>
                                {Math.round(session.totalScore)}
                              </div>
                              <p className="text-xs text-slate-500">Score</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Achievement Banner */}
      {progress?.totalSessions === 0 && (
        <motion.div variants={item}>
          <Card className="border-dashed border-2 border-slate-300 bg-slate-50">
            <CardContent className="p-6 text-center">
              <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Complete Your First Interview!
              </h3>
              <p className="text-slate-500 mb-4">
                Finish your first mock interview to unlock your first achievement badge.
              </p>
              <Progress value={0} className="h-2 max-w-xs mx-auto" />
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
