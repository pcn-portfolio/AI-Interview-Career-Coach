'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Square,
  Play,
  Send,
  Clock,
  ChevronRight,
  AlertTriangle,
  Loader2,
  Lightbulb,
  Volume2,
  SkipForward,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterviewStore } from '@/store/interview-store';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { useWebcam } from '@/hooks/use-webcam';
import { InterviewType, InterviewRole } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function InterviewRoomPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const {
    questions,
    currentQuestionIndex,
    responses,
    isRecording,
    isLoading,
    isSubmitting,
    error,
    setSession,
    setCurrentQuestionIndex,
    addResponse,
    setRecording,
    setLoading,
    setSubmitting,
    setError,
  } = useInterviewStore();

  const {
    audioBlob,
    audioUrl,
    duration,
    startRecording,
    stopRecording,
    resetRecording,
    error: audioError,
  } = useAudioRecorder();

  const {
    videoRef,
    isStreaming,
    isVideoEnabled,
    isAudioEnabled,
    startStream,
    stopStream,
    toggleVideo,
    toggleAudio,
    error: webcamError,
  } = useWebcam();

  const [timeRemaining, setTimeRemaining] = useState(120);
  const [textResponse, setTextResponse] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [sessionData, setSessionData] = useState<{
    type: InterviewType;
    role: InterviewRole;
  } | null>(null);

  // Fetch session data and questions
  useEffect(() => {
    const fetchSession = async () => {
      setLoading(true);
      try {
        // For now, we'll recreate the session from the ID
        // In production, you'd fetch from an API
        const res = await fetch(`/api/interview/${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          setSession({
            id: sessionId,
            type: data.type,
            role: data.role,
            level: data.level,
            questions: data.questions,
          });
          setSessionData({ type: data.type, role: data.role });
        } else {
          // Create a mock session for demo
          const mockQuestions = [
            {
              id: '1',
              content: 'Tell me about yourself and your background.',
              category: 'BEHAVIORAL' as const,
              role: 'GENERAL' as InterviewRole,
              level: 'MID' as const,
              type: 'BEHAVIORAL' as InterviewType,
              difficulty: 1,
              hints: ['Start with your current role', 'Mention key achievements', 'Explain why you\'re interested in this position'],
              sampleAnswer: null,
            },
            {
              id: '2',
              content: 'Describe a challenging project you worked on and how you overcame obstacles.',
              category: 'BEHAVIORAL' as const,
              role: 'GENERAL' as InterviewRole,
              level: 'MID' as const,
              type: 'BEHAVIORAL' as InterviewType,
              difficulty: 2,
              hints: ['Use the STAR method', 'Focus on your specific contributions', 'Highlight the outcome'],
              sampleAnswer: null,
            },
            {
              id: '3',
              content: 'How do you handle tight deadlines and pressure?',
              category: 'BEHAVIORAL' as const,
              role: 'GENERAL' as InterviewRole,
              level: 'MID' as const,
              type: 'BEHAVIORAL' as InterviewType,
              difficulty: 2,
              hints: ['Give a specific example', 'Mention prioritization techniques', 'Discuss communication with stakeholders'],
              sampleAnswer: null,
            },
            {
              id: '4',
              content: 'Tell me about a time you had to learn something new quickly.',
              category: 'BEHAVIORAL' as const,
              role: 'GENERAL' as InterviewRole,
              level: 'MID' as const,
              type: 'BEHAVIORAL' as InterviewType,
              difficulty: 2,
              hints: ['Describe the situation and context', 'Explain your learning approach', 'Share the results'],
              sampleAnswer: null,
            },
            {
              id: '5',
              content: 'How do you approach working with difficult team members?',
              category: 'BEHAVIORAL' as const,
              role: 'GENERAL' as InterviewRole,
              level: 'MID' as const,
              type: 'BEHAVIORAL' as InterviewType,
              difficulty: 3,
              hints: ['Stay professional', 'Seek to understand their perspective', 'Focus on solutions'],
              sampleAnswer: null,
            },
          ];
          
          setSession({
            id: sessionId,
            type: 'BEHAVIORAL' as InterviewType,
            role: 'GENERAL' as InterviewRole,
            level: 'MID' as const,
            questions: mockQuestions,
          });
          setSessionData({ type: 'BEHAVIORAL', role: 'GENERAL' });
        }
      } catch (err) {
        setError('Failed to load interview session');
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId, setSession, setLoading, setError]);

  // Start webcam
  useEffect(() => {
    startStream();
    return () => stopStream();
  }, [startStream, stopStream]);

  // Timer
  useEffect(() => {
    if (isRecording && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleStopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  const currentQuestion = questions[currentQuestionIndex];
  const currentResponse = responses.find((r) => r.questionId === currentQuestion?.id);

  const handleStartRecording = async () => {
    resetRecording();
    setTimeRemaining(120);
    await startRecording();
    setRecording(true, new Date());
  };

  const handleStopRecording = useCallback(() => {
    stopRecording();
    setRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, [stopRecording, setRecording]);

  const handleSubmitResponse = async () => {
    if (!currentQuestion) return;

    setSubmitting(true);

    try {
      // Prepare form data for audio if available
      const formData = new FormData();
      formData.append('questionId', currentQuestion.id);
      formData.append('sessionId', sessionId);

      let transcript = '';

      if (audioBlob) {
        formData.append('audio', audioBlob, 'recording.webm');
        
        // Transcribe audio
        const transcribeRes = await fetch('/api/transcribe', {
          method: 'POST',
          body: formData,
        });

        if (transcribeRes.ok) {
          const data = await transcribeRes.json();
          transcript = data.transcript;
        }
      } else if (textResponse.trim()) {
        transcript = textResponse.trim();
      }

      if (!transcript) {
        setError('Please provide a response (audio or text)');
        setSubmitting(false);
        return;
      }

      // Get AI feedback
      const feedbackRes = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          question: currentQuestion.content,
          type: sessionData?.type || 'BEHAVIORAL',
          role: sessionData?.role || 'GENERAL',
          level: 'MID',
        }),
      });

      if (feedbackRes.ok) {
        const feedback = await feedbackRes.json();
        
        addResponse({
          id: crypto.randomUUID(),
          questionId: currentQuestion.id,
          transcript,
          audioUrl: audioUrl || null,
          score: feedback.score,
          strengths: feedback.strengths,
          weaknesses: feedback.weaknesses,
          tips: feedback.tips,
          detailedFeedback: feedback.detailedFeedback,
          duration: duration,
        });

        // Navigate to feedback page
        router.push(`/interview/${sessionId}/feedback?questionIndex=${currentQuestionIndex}`);
      } else {
        setError('Failed to get feedback. Please try again.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkipQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      resetRecording();
      setTextResponse('');
      setTimeRemaining(120);
    }
  };

  const handleEndSession = () => {
    setShowExitDialog(true);
  };

  const confirmEndSession = async () => {
    try {
      await fetch(`/api/interview/${sessionId}/complete`, {
        method: 'POST',
      });
      router.push('/dashboard');
    } catch (err) {
      router.push('/dashboard');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center text-white">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p>Loading interview...</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Questions Found</h2>
            <p className="text-slate-500 mb-4">Unable to load interview questions.</p>
            <Button onClick={() => router.push('/interview/setup')}>
              Start New Interview
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-slate-600 text-slate-300">
              Question {currentQuestionIndex + 1} of {questions.length}
            </Badge>
            <Progress 
              value={((currentQuestionIndex + 1) / questions.length) * 100} 
              className="w-32 h-2"
            />
          </div>
          
          <div className="flex items-center gap-4">
            {isRecording && (
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="flex items-center gap-2 text-red-400"
              >
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="font-mono">{formatTime(timeRemaining)}</span>
              </motion.div>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-white"
              onClick={handleEndSession}
            >
              <LogOut className="w-4 h-4 mr-2" />
              End Session
            </Button>
          </div>
        </div>
      </div>

      <div className="pt-20 pb-8 px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge className="mb-2 bg-blue-500/20 text-blue-300 border-blue-500/30">
                        {currentQuestion.category.replace('_', ' ')}
                      </Badge>
                      <CardTitle className="text-xl text-white leading-relaxed">
                        {currentQuestion.content}
                      </CardTitle>
                    </div>
                    {currentQuestion.difficulty && (
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full ${
                              i < currentQuestion.difficulty
                                ? 'bg-yellow-500'
                                : 'bg-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                    <div className="mb-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-slate-400"
                        onClick={() => setShowHints(!showHints)}
                      >
                        <Lightbulb className="w-4 h-4 mr-2" />
                        {showHints ? 'Hide Hints' : 'Show Hints'}
                      </Button>
                      
                      <AnimatePresence>
                        {showHints && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2"
                          >
                            <ul className="space-y-1">
                              {currentQuestion.hints.map((hint, index) => (
                                <li
                                  key={index}
                                  className="text-sm text-slate-400 flex items-start gap-2"
                                >
                                  <span className="text-yellow-500">•</span>
                                  {hint}
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Error Message */}
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Audio Controls */}
                  <div className="flex flex-wrap gap-3 mb-4">
                    {!isRecording ? (
                      <Button
                        onClick={handleStartRecording}
                        className="bg-green-600 hover:bg-green-700"
                        size="lg"
                      >
                        <Mic className="w-5 h-5 mr-2" />
                        Start Recording
                      </Button>
                    ) : (
                      <Button
                        onClick={handleStopRecording}
                        className="bg-red-600 hover:bg-red-700"
                        size="lg"
                      >
                        <Square className="w-5 h-5 mr-2" />
                        Stop Recording
                      </Button>
                    )}

                    {audioUrl && !isRecording && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <audio controls src={audioUrl} className="h-10" />
                        <span className="text-sm">{formatTime(duration)}</span>
                      </div>
                    )}
                  </div>

                  {/* Text Response Fallback */}
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">
                      Or type your response:
                    </label>
                    <Textarea
                      placeholder="Type your answer here if you prefer not to use audio..."
                      value={textResponse}
                      onChange={(e) => setTextResponse(e.target.value)}
                      className="min-h-32 bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                      disabled={isRecording}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-between mt-6">
                    <Button
                      variant="ghost"
                      onClick={handleSkipQuestion}
                      className="text-slate-400"
                    >
                      <SkipForward className="w-4 h-4 mr-2" />
                      Skip Question
                    </Button>
                    
                    <Button
                      onClick={handleSubmitResponse}
                      disabled={isSubmitting || (!audioBlob && !textResponse.trim())}
                      className="bg-blue-600 hover:bg-blue-700"
                      size="lg"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          Submit Response
                          <Send className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Video Preview */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800 border-slate-700 sticky top-24">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400">Camera Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {!isStreaming && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Video className="w-12 h-12 text-slate-600" />
                    </div>
                  )}
                </div>

                {/* Video/Audio Controls */}
                <div className="flex justify-center gap-2">
                  <Button
                    variant={isVideoEnabled ? 'default' : 'secondary'}
                    size="icon"
                    onClick={toggleVideo}
                  >
                    {isVideoEnabled ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <VideoOff className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant={isAudioEnabled ? 'default' : 'secondary'}
                    size="icon"
                    onClick={toggleAudio}
                  >
                    {isAudioEnabled ? (
                      <Mic className="w-4 h-4" />
                    ) : (
                      <MicOff className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {(audioError || webcamError) && (
                  <Alert variant="destructive" className="mt-2">
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>
                      {audioError || webcamError}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Tips */}
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-slate-300 mb-2">
                    Tips for a great response:
                  </h4>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>• Speak clearly and at a moderate pace</li>
                    <li>• Use the STAR method for behavioral questions</li>
                    <li>• Keep your answer between 1-2 minutes</li>
                    <li>• Be specific with examples</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Exit Dialog */}
      <Dialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>End Interview Session?</DialogTitle>
            <DialogDescription>
              Your progress will be saved, but any unfinished questions will be skipped.
              Are you sure you want to end this session?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowExitDialog(false)}>
              Continue Interview
            </Button>
            <Button variant="destructive" onClick={confirmEndSession}>
              End Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
