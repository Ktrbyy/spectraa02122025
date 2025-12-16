// Demo data for quick testing - Admins can use these as examples

export const demoLiveClass = {
  title: "Advanced Mathematics - Calculus",
  subject: "Mathematics",
  topic: "Derivatives and Integration",
  scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
  meetingLink: "https://zoom.us/j/example",
  platform: "Zoom",
  thumbnailUrl: "",
};

export const demoRecordedClass = {
  title: "Introduction to Physics",
  category: "Physics",
  subcategory: "Mechanics",
  videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  thumbnailUrl: "",
  duration: "45:30",
  description: "Learn the fundamentals of mechanics including Newton's laws of motion, force, and energy.",
};

export const demoStudyMaterial = {
  title: "Chemistry Notes - Chapter 1",
  subject: "Chemistry",
  chapter: "Chapter 1",
  topic: "Atomic Structure",
  fileUrl: "https://example.com/sample.pdf",
  fileType: "pdf",
  thumbnailUrl: "",
};

export const demoQuiz = {
  title: "Mathematics Quiz - Algebra",
  subject: "Mathematics",
  duration: 30,
  totalMarks: 40,
  questions: [
    {
      question: "What is 2 + 2?",
      options: ["3", "4", "5", "6"],
      correctAnswer: 1,
    },
    {
      question: "Solve for x: 2x + 5 = 11",
      options: ["x = 2", "x = 3", "x = 4", "x = 5"],
      correctAnswer: 1,
    },
    {
      question: "What is the square root of 144?",
      options: ["10", "11", "12", "13"],
      correctAnswer: 2,
    },
    {
      question: "Simplify: 3(x + 2) - 2x",
      options: ["x + 6", "x + 2", "5x + 6", "x - 6"],
      correctAnswer: 0,
    },
  ],
};

export const demoUpdate = {
  title: "Welcome to Gravity!",
  content: "We're excited to have you on our learning platform. Start exploring classes, study materials, and quizzes to enhance your learning experience.",
  imageUrl: "",
  type: "announcement",
};

export const demoChapters = [
  {
    module: "Python Basics",
    order: 1,
    title: "Introduction to Python Programming",
    youtubeId: "dQw4w9WgXcQ",
    coverArt: "",
    estimatedDuration: 15,
    teacherNotes: {
      content: "This chapter introduces students to the Python programming language, covering basic syntax, variables, and data types. Emphasize the importance of understanding variable naming conventions and type systems.",
      aiPrompt: "Generate an engaging interactive exercise for beginners learning Python variables and data types",
      updatedAt: new Date().toISOString(),
    },
    brandedAssets: {
      logo: "",
      colors: {
        primary: "#6366F1",
        secondary: "#EC4899",
      },
    },
  },
  {
    module: "Python Basics",
    order: 2,
    title: "Control Flow: If, Else, and Loops",
    youtubeId: "W5V8B4vXRfE",
    coverArt: "",
    estimatedDuration: 20,
    teacherNotes: {
      content: "This chapter covers conditional statements (if, elif, else) and loops (for, while). Focus on helping students understand decision-making in code and iteration patterns.",
      aiPrompt: "Create practical examples demonstrating control flow in real-world applications",
      updatedAt: new Date().toISOString(),
    },
    brandedAssets: {
      logo: "",
      colors: {
        primary: "#6366F1",
        secondary: "#EC4899",
      },
    },
  },
  {
    module: "Python Basics",
    order: 3,
    title: "Functions and Modular Programming",
    youtubeId: "FFE8qR9kYj0",
    coverArt: "",
    estimatedDuration: 18,
    teacherNotes: {
      content: "This chapter teaches function definition, parameters, return values, and the principles of modular programming. Help students understand how functions promote code reusability and clarity.",
      aiPrompt: "Design function-based coding challenges that encourage modular thinking",
      updatedAt: new Date().toISOString(),
    },
    brandedAssets: {
      logo: "",
      colors: {
        primary: "#6366F1",
        secondary: "#EC4899",
      },
    },
  },
];
