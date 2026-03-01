'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  ChevronRight,
  ArrowRight,
  Trophy,
  Target,
  AlertTriangle,
  Loader2,
  Volume2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useInterviewStore } from '@/store/interview-store';

export default function FeedbackPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = params.id as string;
  const questionIndex = parseInt(searchParams.get('questionIndex') || '0');

  const { questions, responses, setCurrentQuestionIndex } = useInterviewStore();
  const [isLoading, setIsLoading] = useState(true);
  const [currentResponse, setCurrentResponse] = useState<{
    transcript: string | null;
    score: number | null;
    strengths: string[];
    weaknesses: string[];
    tips: string[];
    detailedFeedback: string | null;
    audioUrl: string | null;
  } | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<{
    id: string;
    content: string;
    category: string;
  } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Try to fetch from API first
        const res = await fetch(`/api/interview/${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.responses && data.responses[questionIndex]) {
            setCurrentResponse(data.responses[questionIndex]);
            setCurrentQuestion(data.questions?.[questionIndex] || null);
          } else if (data.questions?.[questionIndex]) {
            setCurrentQuestion(data.questions[questionIndex]);
          }
        }
      } catch (error) {
        console.error('Failed to load feedback:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Check if we have data in the store
    if (questions.length > 0 && responses.length > questionIndex) {
      setCurrentQuestion(questions[questionIndex]);
      setCurrentResponse(responses[questionIndex]);
      setIsLoading(false);
    } else {
      loadData();
    }
  }, [sessionId, questionIndex, questions, responses]);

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

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Great';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Needs Improvement';
  };

  const handleNextQuestion = () => {
    const nextIndex = questionIndex + 1;
    if (nextIndex < questions.length) {
      setCurrentQuestionIndex(nextIndex);
      router.push(`/interview/${sessionId}?index=${nextIndex}`);
    } else {
      router.push(`/interview/${sessionId}/complete`);
    }
  };

  const handleViewComplete = () => {
    router.push(`/interview/${sessionId}/complete`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-500">Analyzing your response...</p>
        </div>
      </div>
    );
  }

  const score = currentResponse?.score ?? 0;
  const hasNextQuestion = questionIndex < questions.length - 1;
  const isLastQuestion = questionIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-2">
              Question {questionIndex + 1} of {questions.length || 5}
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900">Your Feedback</h1>
            {currentQuestion && (
              <p className="text-slate-500 mt-2">{currentQuestion.content}</p>
            )}
          </div>

          {/* Score Card */}
          <Card className="border-0 shadow-xl overflow-hidden">
            <div className={`h-2 bg-gradient-to-r ${getScoreGradient(score)}`} />
            <CardContent className="p-8">
              <div className="flex flex-col items-center text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                  className={`w-32 h-32 rounded-full bg-gradient-to-br ${getScoreGradient(score)} flex items-center justify-center mb-4`}
                >
                  <span className="text-4xl font-bold text-white">{Math.round(score)}</span>
                </motion.div>
                <h2 className={`text-2xl font-bold ${getScoreColor(score)}`}>
                  {getScoreLabel(score)}
                </h2>
                <Progress value={score} className="w-48 h-2 mt-4" />
              </div>

              {/* Transcript */}
              {currentResponse?.transcript && (
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-2">Your Response</h3>
                  <div className="bg-slate-50 rounded-lg p-4 text-slate-600 text-sm leading-relaxed">
                    {currentResponse.transcript}
                  </div>
                  {currentResponse.audioUrl && (
                    <div className="mt-3 flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-slate-400" />
                      <audio controls src={currentResponse.audioUrl} className="h-8" />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Strengths */}
          {currentResponse?.strengths && currentResponse.strengths.length > 0 && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 className="w-5 h-5" />
                  Strengths
                </CardTitle>
                <CardDescription>What you did well in your response</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {currentResponse.strengths.map((strength, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-slate-600">{strength}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Weaknesses */}
          {currentResponse?.weaknesses && currentResponse.weaknesses.length > 0 && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-700">
                  <AlertTriangle className="w-5 h-5" />
                  Areas for Improvement
                </CardTitle>
                <CardDescription>Where you can improve</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {currentResponse.weaknesses.map((weakness, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <XCircle className="w-3 h-3 text-amber-600" />
                      </div>
                      <span className="text-slate-600">{weakness}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          {currentResponse?.tips && currentResponse.tips.length > 0 && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Lightbulb className="w-5 h-5" />
                  Tips for Next Time
                </CardTitle>
                <CardDescription>Actionable advice to improve</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {currentResponse.tips.map((tip, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Lightbulb className="w-3 h-3 text-blue-600" />
                      </div>
                      <span className="text-slate-600">{tip}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Detailed Feedback */}
          {currentResponse?.detailedFeedback && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-600" />
                  Detailed Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 leading-relaxed">
                  {currentResponse.detailedFeedback}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
            >
              End Session
            </Button>
            
            {hasNextQuestion ? (
              <Button
                onClick={handleNextQuestion}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              >
                Next Question
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleViewComplete}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                View Summary
                <Trophy className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
