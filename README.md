# AI Interview & Career Coach

A production-ready AI-powered interview coaching platform that helps job seekers practice mock interviews with real-time AI feedback, track their progress, and improve their career prospects.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Prisma](https://img.shields.io/badge/Prisma-6.0-2D3748)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC)

## 🚀 Features

### Core Features
- **Mock Interview System**: Practice with AI-generated questions across multiple domains
- **Real-time AI Feedback**: Get instant analysis on your responses with scores, strengths, weaknesses, and suggestions
- **Speech-to-Text Integration**: Record your answers via microphone and get them transcribed automatically
- **Video Recording**: Practice with webcam to improve your body language and presentation skills

### Progress Tracking
- **Dashboard Analytics**: Track your interview performance with visual charts and statistics
- **Session History**: Review past interview sessions with detailed feedback
- **Progress Over Time**: See your improvement trends across multiple sessions

### Gamification
- **Achievement Badges**: Earn badges for milestones like first interview, streak days, and performance achievements
- **Practice Streaks**: Maintain daily practice streaks to build consistency
- **Performance Milestones**: Track your progress toward expertise levels

### User Management
- **Secure Authentication**: Email/password and Google OAuth login support
- **Profile Customization**: Set career goals, job target, and preferences
- **Data Export**: Export your session data for external analysis

### Admin Panel
- **Question Bank Management**: Add, edit, and delete interview questions
- **Category Organization**: Organize questions by domain (Technical, Behavioral, Leadership, etc.)
- **Difficulty Levels**: Filter and manage questions by difficulty

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Database | SQLite + Prisma ORM |
| Authentication | NextAuth.js |
| AI Integration | z-ai-web-dev-sdk (STT + LLM) |
| UI Components | shadcn/ui + Radix UI |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| State Management | Zustand |
| Charts | Recharts |
| Form Handling | React Hook Form + Zod |

## 📁 Project Structure

```
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seed script
├── src/
│   ├── app/
│   │   ├── (admin)/       # Admin panel routes
│   │   ├── (auth)/        # Authentication pages
│   │   ├── (dashboard)/   # Main application routes
│   │   └── api/           # API endpoints
│   ├── components/
│   │   ├── landing/       # Landing page components
│   │   └── ui/            # Reusable UI components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions
│   ├── store/             # Zustand stores
│   └── types/             # TypeScript definitions
├── public/                # Static assets
└── db/                    # SQLite database
```

## 🏃 Getting Started

### Prerequisites
- Node.js 18+ or Bun
- npm, yarn, or bun package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/ai-interview-career-coach.git
cd ai-interview-career-coach
```

2. **Install dependencies**
```bash
bun install
# or
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL=file:./db/custom.db
NEXTAUTH_SECRET=your-super-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

4. **Initialize the database**
```bash
bunx prisma generate
bunx prisma db push
bunx prisma db seed
```

5. **Start the development server**
```bash
bun run dev
```

6. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| User | demo@interviewcoach.ai | demo123 |
| Admin | admin@interviewcoach.ai | admin123 |

## 📱 Screenshots

### Landing Page
Beautiful landing page with feature highlights, testimonials, and pricing plans.

### Dashboard
Interactive dashboard with performance analytics, recent sessions, and quick actions.

### Interview Room
Immersive interview experience with webcam, microphone, timer, and real-time recording.

### Feedback Analysis
Detailed AI-generated feedback with scores, strengths, weaknesses, and improvement suggestions.

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `GET/POST /api/auth/[...nextauth]` - NextAuth.js endpoints

### Interview
- `POST /api/interview/session` - Create new interview session
- `GET /api/interview/[id]` - Get interview details
- `POST /api/interview/[id]/complete` - Complete interview session

### AI Features
- `POST /api/transcribe` - Speech-to-text transcription
- `POST /api/feedback` - Generate AI feedback

### User
- `GET/PUT /api/user/profile` - Profile management
- `GET /api/user/sessions` - Session history
- `GET /api/user/progress` - Progress statistics
- `GET /api/user/badges` - User badges
- `POST /api/user/export` - Export data

### Admin
- `GET/POST /api/questions` - Question management
- `PUT/DELETE /api/questions/[id]` - Single question operations

## 🔮 Future Roadmap

### Phase 2 - Enhanced AI
- [ ] **AI Interviewer Avatar**: Virtual interviewer with realistic expressions
- [ ] **Voice Analysis**: Detect confidence, hesitation, and emotional tone
- [ ] **Body Language Analysis**: AI-powered posture and gesture feedback
- [ ] **Custom Question Generation**: AI-generated questions based on job description

### Phase 3 - Collaboration
- [ ] **Peer Mock Interviews**: Practice with other users in real-time
- [ ] **Mentor Matching**: Connect with industry mentors
- [ ] **Community Forums**: Share tips and experiences
- [ ] **Group Interviews**: Practice panel interview scenarios

### Phase 4 - Enterprise
- [ ] **Team Management**: Corporate training dashboards
- [ ] **Custom Branding**: White-label solutions
- [ ] **API Access**: Integration with HR systems
- [ ] **Analytics Dashboard**: Team performance insights

### Phase 5 - Mobile
- [ ] **iOS App**: Native mobile experience
- [ ] **Android App**: Cross-platform support
- [ ] **Offline Mode**: Practice without internet
- [ ] **Push Notifications**: Daily practice reminders

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Prisma](https://www.prisma.io/) for the amazing ORM
- [NextAuth.js](https://next-auth.js.org/) for authentication
- [Framer Motion](https://www.framer.com/motion/) for smooth animations
- [Recharts](https://recharts.org/) for data visualization

---

Made with ❤️ by AI Interview Coach Team
