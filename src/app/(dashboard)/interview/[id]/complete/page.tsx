'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Trophy,
  Target,
  Clock,
  Mic,
  ChevronRight,
  Star,
  Flame,
  Award,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useInterviewStore, selectAverageScore } from '@/store/interview-store';
import Link from 'next/link';

export default function SessionCompletePage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const { questions, responses, reset } = useInterviewStore();
  const averageScore = selectAverageScore({ questions, responses, currentQuestionIndex: 0 } as any);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionData, setSessionData] = useState<{
    totalScore: number | null;
    type: string;
    role: string;
    completedAt: string;
  } | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);

  useEffect(() => {
    const completeSession = async () => {
      try {
        const res = await fetch(`/api/interview/${sessionId}/complete`, {
          method: 'POST',
        });

        if (res.ok) {
          const data = await res.json();
          setSessionData({
            totalScore: data.session?.totalScore ?? averageScore,
            type: 'BEHAVIORAL',
            role: 'GENERAL',
            completedAt: data.session?.completedAt ?? new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error('Failed to complete session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Check if we have store data
    if (responses.length > 0) {
      completeSession();
    } else {
      // Fetch session data
      fetch(`/api/interview/${sessionId}`)
        .then((res) => res.json())
        .then((data) => {
          setSessionData({
            totalScore: data.totalScore ?? averageScore,
            type: data.type,
            role: data.role,
            completedAt: data.completedAt ?? new Date().toISOString(),
          });
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [sessionId, responses.length, averageScore]);

  const score = sessionData?.totalScore ?? averageScore ?? 0;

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

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Outstanding performance! You\'re ready to ace your interview!';
    if (score >= 80) return 'Great job! You\'re well-prepared for your interview.';
    if (score >= 70) return 'Good work! Keep practicing to improve further.';
    if (score >= 60) return 'You\'re making progress. Focus on the areas for improvement.';
    return 'Keep practicing! Every session helps you improve.';
  };

  const handlePracticeAgain = () => {
    reset();
    router.push('/interview/setup');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 mx-auto mb-4"
          >
            <Trophy className="w-16 h-16 text-yellow-500" />
          </motion.div>
          <p className="text-slate-500">Finalizing your results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Celebration Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 10, stiffness: 200 }}
              className="inline-block mb-4"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg">
                <Trophy className="w-12 h-12 text-white" />
              </div>
            </motion.div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Session Complete!</h1>
            <p className="text-slate-500">Great job completing your practice session</p>
          </div>

          {/* Score Summary Card */}
          <Card className="border-0 shadow-xl overflow-hidden">
            <div className={`h-2 bg-gradient-to-r ${getScoreGradient(score)}`} />
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Score Circle */}
                <div className="flex flex-col items-center justify-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                    className={`w-40 h-40 rounded-full bg-gradient-to-br ${getScoreGradient(score)} flex items-center justify-center mb-4 shadow-lg`}
                  >
                    <div className="text-center text-white">
                      <span className="text-5xl font-bold">{Math.round(score)}</span>
                      <span className="text-xl block">/ 100</span>
                    </div>
                  </motion.div>
                  <Progress value={score} className="w-48 h-3" />
                  <p className="text-slate-500 mt-3 text-center text-sm">
                    {getScoreMessage(score)}
                  </p>
                </div>

                {/* Stats */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900 mb-4">Session Summary</h3>
                  
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Mic className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Questions Answered</p>
                      <p className="font-semibold text-slate-900">{responses.length || questions.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Target className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Interview Type</p>
                      <p className="font-semibold text-slate-900">
                        {sessionData?.type?.replace('_', ' ') || 'Behavioral'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Completed At</p>
                      <p className="font-semibold text-slate-900">
                        {new Date(sessionData?.completedAt || Date.now()).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Earned Badges */}
          {earnedBadges.length > 0 && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  Badges Earned
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  {earnedBadges.map((badge, index) => (
                    <motion.div
                      key={badge}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.2 }}
                      className="text-center"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-full flex items-center justify-center mb-2">
                        <span className="text-2xl">🏆</span>
                      </div>
                      <p className="text-xs text-slate-600">{badge}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Performance Breakdown */}
          {responses.length > 0 && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-blue-500" />
                  Question Scores
                </CardTitle>
                <CardDescription>Your performance on each question</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {responses.map((response, index) => (
                    <div
                      key={response.id}
                      className="flex items-center gap-3"
                    >
                      <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <Progress
                        value={response.score ?? 0}
                        className="flex-1 h-2"
                      />
                      <span className={`text-sm font-medium w-12 text-right ${getScoreColor(response.score ?? 0)}`}>
                        {Math.round(response.score ?? 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => router.push('/dashboard')}
            >
              Go to Dashboard
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              onClick={handlePracticeAgain}
            >
              Practice Again
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* Share Results */}
          <div className="text-center pt-4">
            <Button variant="ghost" size="sm" className="text-slate-500">
              <Share2 className="w-4 h-4 mr-2" />
              Share Your Results
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
