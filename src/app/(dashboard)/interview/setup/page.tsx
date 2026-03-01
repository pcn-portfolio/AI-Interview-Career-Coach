'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Mic, 
  ArrowRight, 
  Loader2, 
  Brain, 
  Users, 
  Code, 
  Server,
  Settings,
  Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import { InterviewType, InterviewRole, ExperienceLevel } from '@/types';

const interviewTypes = [
  {
    value: InterviewType.TECHNICAL,
    label: 'Technical Interview',
    description: 'Coding problems, algorithms, and technical concepts',
    icon: Code,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    value: InterviewType.BEHAVIORAL,
    label: 'Behavioral Interview',
    description: 'Leadership, teamwork, and soft skills',
    icon: Users,
    color: 'from-purple-500 to-pink-500',
  },
  {
    value: InterviewType.SYSTEM_DESIGN,
    label: 'System Design',
    description: 'Architecture, scalability, and design patterns',
    icon: Server,
    color: 'from-green-500 to-emerald-500',
  },
];

const roles = [
  { value: InterviewRole.FRONTEND, label: 'Frontend Developer' },
  { value: InterviewRole.BACKEND, label: 'Backend Developer' },
  { value: InterviewRole.FULLSTACK, label: 'Full-Stack Developer' },
  { value: InterviewRole.DEVOPS, label: 'DevOps Engineer' },
  { value: InterviewRole.DATA_SCIENCE, label: 'Data Scientist' },
  { value: InterviewRole.PRODUCT, label: 'Product Manager' },
  { value: InterviewRole.GENERAL, label: 'General / Any Role' },
];

const experienceLevels = [
  { value: ExperienceLevel.JUNIOR, label: 'Junior (0-2 years)', description: 'Entry-level positions' },
  { value: ExperienceLevel.MID, label: 'Mid-level (2-5 years)', description: 'Intermediate positions' },
  { value: ExperienceLevel.SENIOR, label: 'Senior (5+ years)', description: 'Senior and lead positions' },
];

export default function InterviewSetupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const [selectedType, setSelectedType] = useState<InterviewType>(
    (searchParams.get('type') as InterviewType) || InterviewType.TECHNICAL
  );
  const [selectedRole, setSelectedRole] = useState<InterviewRole>(
    (searchParams.get('role') as InterviewRole) || InterviewRole.FULLSTACK
  );
  const [selectedLevel, setSelectedLevel] = useState<ExperienceLevel>(
    (session?.user?.experienceLevel as ExperienceLevel) || ExperienceLevel.MID
  );
  const [questionCount, setQuestionCount] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartInterview = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/interview/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          role: selectedRole,
          level: selectedLevel,
          questionCount,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create interview session');
      }

      const data = await response.json();
      router.push(`/interview/${data.sessionId}`);
    } catch (err) {
      setError('Failed to start interview. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Setup Your Interview</h1>
        <p className="text-slate-500">Customize your mock interview session</p>
      </motion.div>

      <div className="grid gap-6">
        {/* Interview Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                Interview Type
              </CardTitle>
              <CardDescription>Choose the type of interview you want to practice</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-3 gap-3">
                {interviewTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setSelectedType(type.value)}
                    className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                      selectedType === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {selectedType === type.value && (
                      <div className={`absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-r ${type.color}`} />
                    )}
                    <div className={`w-10 h-10 bg-gradient-to-br ${type.color} rounded-lg flex items-center justify-center mb-3`}>
                      <type.icon className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="font-semibold text-slate-900">{type.label}</h3>
                    <p className="text-xs text-slate-500 mt-1">{type.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Role and Level Selection */}
        <div className="grid sm:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-slate-200 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-green-600" />
                  Target Role
                </CardTitle>
                <CardDescription>Select the role you&apos;re preparing for</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as InterviewRole)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-slate-200 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  Experience Level
                </CardTitle>
                <CardDescription>Your current experience level</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={selectedLevel} onValueChange={(v) => setSelectedLevel(v as ExperienceLevel)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        <div>
                          <span>{level.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Question Count */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="w-5 h-5 text-orange-600" />
                Number of Questions
              </CardTitle>
              <CardDescription>How many questions do you want to answer?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Questions</span>
                  <Badge variant="outline" className="text-lg font-bold">
                    {questionCount}
                  </Badge>
                </div>
                <Slider
                  value={[questionCount]}
                  onValueChange={(value) => setQuestionCount(value[0])}
                  min={3}
                  max={15}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>3 questions</span>
                  <span>~{Math.round(questionCount * 3)} minutes</span>
                  <span>15 questions</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Summary and Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-0 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Ready to Practice?</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="border-white/30 bg-white/10 text-white">
                      {interviewTypes.find((t) => t.value === selectedType)?.label}
                    </Badge>
                    <Badge variant="outline" className="border-white/30 bg-white/10 text-white">
                      {roles.find((r) => r.value === selectedRole)?.label}
                    </Badge>
                    <Badge variant="outline" className="border-white/30 bg-white/10 text-white">
                      {questionCount} Questions
                    </Badge>
                  </div>
                </div>
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-blue-700 hover:bg-blue-50 w-full sm:w-auto"
                  onClick={handleStartInterview}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      Start Interview
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
              {error && (
                <p className="text-red-200 text-sm mt-4">{error}</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
