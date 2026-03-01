import { PrismaClient, ExperienceLevel, InterviewType, InterviewRole, QuestionCategory, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const questions = [
  // Technical - Frontend
  {
    content: "Explain the concept of closures in JavaScript and provide a practical example of when you would use them.",
    category: QuestionCategory.CODING,
    role: InterviewRole.FRONTEND,
    level: ExperienceLevel.MID,
    type: InterviewType.TECHNICAL,
    difficulty: 3,
    hints: JSON.stringify(["Think about lexical scope", "Consider callback functions", "Data privacy patterns"]),
    sampleAnswer: "Closures are functions that have access to variables from their outer (enclosing) scope even after the outer function has returned. A practical use case is creating private variables or implementing the module pattern..."
  },
  {
    content: "What is the Virtual DOM in React and how does it improve performance?",
    category: QuestionCategory.CODING,
    role: InterviewRole.FRONTEND,
    level: ExperienceLevel.MID,
    type: InterviewType.TECHNICAL,
    difficulty: 2,
    hints: JSON.stringify(["Compare with direct DOM manipulation", "Think about reconciliation", "Batching updates"]),
    sampleAnswer: "The Virtual DOM is a lightweight JavaScript representation of the actual DOM. React uses it to efficiently update the UI by comparing the current and new virtual DOM trees (diffing), then applying only necessary changes to the real DOM (reconciliation)..."
  },
  {
    content: "Describe the difference between CSS Grid and Flexbox. When would you choose one over the other?",
    category: QuestionCategory.CODING,
    role: InterviewRole.FRONTEND,
    level: ExperienceLevel.JUNIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 2,
    hints: JSON.stringify(["Consider dimensions", "Think about layout complexity", "Browser support"]),
    sampleAnswer: "Flexbox is one-dimensional, ideal for layouts in a single row or column. CSS Grid is two-dimensional, perfect for complex layouts with rows and columns..."
  },
  {
    content: "How would you optimize a web application's performance that's loading slowly?",
    category: QuestionCategory.SYSTEM_DESIGN,
    role: InterviewRole.FRONTEND,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 4,
    hints: JSON.stringify(["Code splitting", "Image optimization", "Caching strategies", "CDN usage"]),
    sampleAnswer: "I would approach this systematically: First, profile using DevTools to identify bottlenecks. Then implement code splitting and lazy loading, optimize images, use CDN, implement caching strategies..."
  },
  // Technical - Backend
  {
    content: "Explain the difference between SQL and NoSQL databases. When would you use each?",
    category: QuestionCategory.CODING,
    role: InterviewRole.BACKEND,
    level: ExperienceLevel.MID,
    type: InterviewType.TECHNICAL,
    difficulty: 2,
    hints: JSON.stringify(["Data structure", "Scalability needs", "ACID properties", "Use case examples"]),
    sampleAnswer: "SQL databases are relational, table-based with predefined schemas. NoSQL databases are non-relational, document-based with flexible schemas. Choose SQL for complex relationships and ACID compliance, NoSQL for scalability and flexible data..."
  },
  {
    content: "What is a microservices architecture and what are its main advantages and challenges?",
    category: QuestionCategory.SYSTEM_DESIGN,
    role: InterviewRole.BACKEND,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 4,
    hints: JSON.stringify(["Service independence", "Deployment complexity", "Data consistency", "Network overhead"]),
    sampleAnswer: "Microservices architecture breaks an application into small, independent services. Advantages include scalability, technology flexibility, and team autonomy. Challenges include distributed system complexity, data consistency, and operational overhead..."
  },
  {
    content: "How would you design a rate limiter for an API?",
    category: QuestionCategory.SYSTEM_DESIGN,
    role: InterviewRole.BACKEND,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 4,
    hints: JSON.stringify(["Rate limiting algorithms", "Storage choice", "Distributed considerations"]),
    sampleAnswer: "I would implement a rate limiter using either token bucket or sliding window algorithm, stored in Redis for distributed systems. Consider edge cases like burst traffic, client identification, and graceful degradation..."
  },
  {
    content: "Explain RESTful API design principles and best practices.",
    category: QuestionCategory.CODING,
    role: InterviewRole.BACKEND,
    level: ExperienceLevel.JUNIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 2,
    hints: JSON.stringify(["HTTP methods", "Resource naming", "Status codes", "Versioning"]),
    sampleAnswer: "RESTful APIs follow principles: stateless communication, resource-based URLs, proper HTTP methods (GET, POST, PUT, DELETE), meaningful status codes, and consistent error handling..."
  },
  // Technical - Fullstack
  {
    content: "Describe the architecture you would use to build a real-time chat application.",
    category: QuestionCategory.SYSTEM_DESIGN,
    role: InterviewRole.FULLSTACK,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 4,
    hints: JSON.stringify(["WebSocket vs SSE", "Message storage", "Scaling considerations", "Presence system"]),
    sampleAnswer: "I would use WebSockets for real-time communication, Redis Pub/Sub for message distribution, a database for message persistence, and implement presence tracking with heartbeats..."
  },
  {
    content: "How would you implement authentication and authorization in a web application?",
    category: QuestionCategory.CODING,
    role: InterviewRole.FULLSTACK,
    level: ExperienceLevel.MID,
    type: InterviewType.TECHNICAL,
    difficulty: 3,
    hints: JSON.stringify(["Session vs JWT", "OAuth integration", "Role-based access", "Security best practices"]),
    sampleAnswer: "I would implement JWT-based authentication with refresh tokens, support OAuth providers for social login, use role-based access control for authorization, and implement security measures like CSRF protection and secure cookie settings..."
  },
  // Behavioral
  {
    content: "Tell me about a time when you had to deal with a difficult team member. How did you handle the situation?",
    category: QuestionCategory.TEAMWORK,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.MID,
    type: InterviewType.BEHAVIORAL,
    difficulty: 3,
    hints: JSON.stringify(["Use STAR method", "Focus on resolution", "Show empathy"]),
    sampleAnswer: "I would use the STAR method to describe a specific situation, the task at hand, actions I took to address the issue professionally, and the positive outcome achieved..."
  },
  {
    content: "Describe a project where you had to learn a new technology quickly. How did you approach it?",
    category: QuestionCategory.PROBLEM_SOLVING,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.JUNIOR,
    type: InterviewType.BEHAVIORAL,
    difficulty: 2,
    hints: JSON.stringify(["Learning strategy", "Resources used", "Timeline", "Outcome"]),
    sampleAnswer: "I would describe the situation, outline my learning approach including documentation, tutorials, and practice projects, and explain how I successfully delivered the project..."
  },
  {
    content: "Tell me about a time when you disagreed with your manager's decision. How did you handle it?",
    category: QuestionCategory.COMMUNICATION,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.BEHAVIORAL,
    difficulty: 3,
    hints: JSON.stringify(["Professional approach", "Data-driven arguments", "Accepting final decisions"]),
    sampleAnswer: "I would describe a specific situation where I respectfully presented my perspective with data and reasoning, while being open to understanding the bigger picture and supporting the final decision..."
  },
  {
    content: "How do you prioritize tasks when working on multiple projects simultaneously?",
    category: QuestionCategory.LEADERSHIP,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.MID,
    type: InterviewType.BEHAVIORAL,
    difficulty: 2,
    hints: JSON.stringify(["Framework used", "Communication with stakeholders", "Flexibility"]),
    sampleAnswer: "I use a combination of urgency/importance matrix and regular communication with stakeholders to align priorities. I also build in buffer time for unexpected tasks..."
  },
  {
    content: "Describe a time when you failed at something. What did you learn from it?",
    category: QuestionCategory.PROBLEM_SOLVING,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.MID,
    type: InterviewType.BEHAVIORAL,
    difficulty: 3,
    hints: JSON.stringify(["Honest reflection", "Growth mindset", "Concrete changes made"]),
    sampleAnswer: "I would describe a specific failure honestly, focus on what I learned, and explain the concrete steps I took to improve and prevent similar failures in the future..."
  },
  {
    content: "Tell me about a time when you had to make a decision with incomplete information.",
    category: QuestionCategory.LEADERSHIP,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.BEHAVIORAL,
    difficulty: 4,
    hints: JSON.stringify(["Decision framework", "Risk assessment", "Contingency planning"]),
    sampleAnswer: "I would describe how I assessed the available information, identified risks, consulted relevant stakeholders when possible, made a timely decision, and planned for contingencies..."
  },
  {
    content: "How do you handle tight deadlines and pressure situations?",
    category: QuestionCategory.PROBLEM_SOLVING,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.JUNIOR,
    type: InterviewType.BEHAVIORAL,
    difficulty: 2,
    hints: JSON.stringify(["Time management", "Communication", "Stress management"]),
    sampleAnswer: "I stay calm under pressure by breaking down tasks, communicating early about potential blockers, focusing on the most critical items first, and maintaining healthy work habits..."
  },
  {
    content: "Describe a situation where you had to explain a complex technical concept to a non-technical audience.",
    category: QuestionCategory.COMMUNICATION,
    role: InterviewRole.GENERAL,
    level: ExperienceLevel.MID,
    type: InterviewType.BEHAVIORAL,
    difficulty: 3,
    hints: JSON.stringify(["Audience awareness", "Analogies used", "Feedback sought"]),
    sampleAnswer: "I would describe how I tailored my explanation using relatable analogies, avoided jargon, checked for understanding, and adjusted based on the audience's questions..."
  },
  // DevOps
  {
    content: "Explain the concept of CI/CD and its benefits for software development.",
    category: QuestionCategory.CODING,
    role: InterviewRole.DEVOPS,
    level: ExperienceLevel.MID,
    type: InterviewType.TECHNICAL,
    difficulty: 3,
    hints: JSON.stringify(["Automation benefits", "Quality gates", "Deployment frequency", "Rollback capabilities"]),
    sampleAnswer: "CI/CD automates the process of integrating code changes and deploying to production. Benefits include faster release cycles, early bug detection, consistent deployments, and reduced manual errors..."
  },
  {
    content: "How would you design a monitoring and alerting system for a production environment?",
    category: QuestionCategory.SYSTEM_DESIGN,
    role: InterviewRole.DEVOPS,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 4,
    hints: JSON.stringify(["Metrics to track", "Alert thresholds", "Incident response", "Tool selection"]),
    sampleAnswer: "I would implement comprehensive monitoring including infrastructure metrics, application performance monitoring, log aggregation, and set up alerting with appropriate thresholds and escalation paths..."
  },
  // Data Science
  {
    content: "Explain the difference between supervised and unsupervised learning with examples.",
    category: QuestionCategory.CODING,
    role: InterviewRole.DATA_SCIENCE,
    level: ExperienceLevel.JUNIOR,
    type: InterviewType.TECHNICAL,
    difficulty: 2,
    hints: JSON.stringify(["Label presence", "Use cases", "Algorithm examples"]),
    sampleAnswer: "Supervised learning uses labeled data to train models for prediction tasks (classification, regression). Unsupervised learning finds patterns in unlabeled data (clustering, dimensionality reduction)..."
  },
  {
    content: "How would you handle imbalanced datasets in a classification problem?",
    category: QuestionCategory.CODING,
    role: InterviewRole.DATA_SCIENCE,
    level: ExperienceLevel.MID,
    type: InterviewType.TECHNICAL,
    difficulty: 3,
    hints: JSON.stringify(["Resampling techniques", "Algorithm adjustments", "Evaluation metrics"]),
    sampleAnswer: "I would use techniques like SMOTE for oversampling, random undersampling, adjust class weights in the algorithm, and use appropriate metrics like F1-score, precision-recall curve instead of accuracy..."
  },
  // Product
  {
    content: "How would you prioritize features for a product roadmap?",
    category: QuestionCategory.LEADERSHIP,
    role: InterviewRole.PRODUCT,
    level: ExperienceLevel.MID,
    type: InterviewType.BEHAVIORAL,
    difficulty: 3,
    hints: JSON.stringify(["Framework used", "Stakeholder input", "Data-driven decisions"]),
    sampleAnswer: "I would use frameworks like RICE (Reach, Impact, Confidence, Effort) scoring, gather input from stakeholders, consider strategic alignment, and balance quick wins with long-term initiatives..."
  },
  {
    content: "Describe how you would validate a new product idea before development.",
    category: QuestionCategory.PROBLEM_SOLVING,
    role: InterviewRole.PRODUCT,
    level: ExperienceLevel.SENIOR,
    type: InterviewType.BEHAVIORAL,
    difficulty: 4,
    hints: JSON.stringify(["User research", "MVP approach", "Success metrics"]),
    sampleAnswer: "I would conduct user interviews, create a prototype for testing, run A/B tests if applicable, define success metrics, and use the build-measure-learn cycle to iterate quickly..."
  },
];

async function main() {
  console.log('Starting seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@interviewcoach.ai' },
    update: {},
    create: {
      email: 'admin@interviewcoach.ai',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
      experienceLevel: 'SENIOR',
    },
  });

  console.log('Created admin user:', admin.email);

  // Create demo user
  const demoPassword = await bcrypt.hash('demo123', 10);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@interviewcoach.ai' },
    update: {},
    create: {
      email: 'demo@interviewcoach.ai',
      name: 'Demo User',
      password: demoPassword,
      role: 'USER',
      experienceLevel: 'MID',
    },
  });

  console.log('Created demo user:', demo.email);

  // Create questions
  for (const question of questions) {
    await prisma.question.create({
      data: question,
    });
  }

  console.log(`Created ${questions.length} questions`);

  // Create user progress for demo user
  await prisma.userProgress.upsert({
    where: { userId: demo.id },
    update: {},
    create: {
      userId: demo.id,
      totalSessions: 0,
      totalQuestions: 0,
      averageScore: 0,
      streak: 0,
      longestStreak: 0,
    },
  });

  console.log('Created user progress for demo user');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
