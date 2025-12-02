import React, { useEffect, useState } from 'react';
import { ArrowLeft, ClipboardList, Clock, CheckCircle, XCircle, Trophy } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface QuizType {
  id: string;
  title: string;
  subject: string;
  questions: Question[];
  duration: number;
  totalMarks: number;
}

interface QuizProps {
  onBack: () => void;
}

export const Quiz: React.FC<QuizProps> = ({ onBack }) => {
  const { accessToken, user } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState<QuizType | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  useEffect(() => {
    if (selectedQuiz && timeLeft > 0 && !quizCompleted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && selectedQuiz && !quizCompleted) {
      handleSubmitQuiz();
    }
  }, [timeLeft, selectedQuiz, quizCompleted]);

  const fetchQuizzes = async () => {
    try {
      const response = await fetch(getServerUrl('/quizzes'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setQuizzes(data.quizzes || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quiz: QuizType) => {
    setSelectedQuiz(quiz);
    setCurrentQuestion(0);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setTimeLeft(quiz.duration * 60);
    setQuizCompleted(false);
    setScore(0);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleSubmitQuiz = async () => {
    if (!selectedQuiz) return;

    let calculatedScore = 0;
    selectedQuiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) {
        calculatedScore++;
      }
    });

    setScore(calculatedScore);
    setQuizCompleted(true);

    // Save attempt to backend
    if (user) {
      try {
        await fetch(getServerUrl('/quiz-attempts'), {
          method: 'POST',
          headers: getAuthHeaders(accessToken || undefined),
          body: JSON.stringify({
            quizId: selectedQuiz.id,
            answers,
            score: calculatedScore,
            totalQuestions: selectedQuiz.questions.length,
            timeTaken: (selectedQuiz.duration * 60) - timeLeft,
          }),
        });
      } catch (error) {
        console.error('Error saving quiz attempt:', error);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (quizCompleted && selectedQuiz) {
    const percentage = (score / selectedQuiz.questions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
        <div className="bg-gradient-to-r from-orange-500 to-yellow-600 text-white px-4 py-6 md:px-8 md:py-8">
          <div className="max-w-7xl mx-auto">
            <button
              onClick={() => {
                setSelectedQuiz(null);
                setQuizCompleted(false);
              }}
              className="flex items-center gap-2 text-white hover:text-orange-100 mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Quizzes
            </button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-8 text-center"
          >
            <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-gray-900 mb-2">Quiz Completed!</h1>
            <p className="text-gray-600 mb-6">{selectedQuiz.title}</p>

            <div className="bg-gradient-to-br from-orange-500 to-yellow-600 text-white rounded-2xl p-8 mb-6">
              <p className="text-orange-100 mb-2">Your Score</p>
              <p className="mb-2">
                {score} / {selectedQuiz.questions.length}
              </p>
              <p className="text-orange-100">{percentage.toFixed(1)}%</p>
            </div>

            <div className="space-y-4">
              {selectedQuiz.questions.map((q, i) => {
                const userAnswer = answers[i];
                const isCorrect = userAnswer === q.correctAnswer;

                return (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 text-left">
                    <div className="flex items-start gap-3 mb-2">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-1" />
                      )}
                      <div className="flex-1">
                        <p className="text-gray-900 mb-2">{q.question}</p>
                        <p className="text-gray-600">
                          Your answer: {userAnswer === -1 ? 'Not answered' : q.options[userAnswer]}
                        </p>
                        {!isCorrect && (
                          <p className="text-green-700">
                            Correct answer: {q.options[q.correctAnswer]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (selectedQuiz) {
    const question = selectedQuiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / selectedQuiz.questions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
        <div className="bg-gradient-to-r from-orange-500 to-yellow-600 text-white px-4 py-6 md:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white">{selectedQuiz.title}</h2>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                <Clock className="w-5 h-5" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-full h-2">
              <div
                className="bg-white h-full rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-3xl shadow-lg p-8"
          >
            <p className="text-gray-500 mb-2">
              Question {currentQuestion + 1} of {selectedQuiz.questions.length}
            </p>
            <h2 className="text-gray-900 mb-6">{question.question}</h2>

            <div className="space-y-3 mb-8">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    answers[currentQuestion] === index
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        answers[currentQuestion] === index
                          ? 'border-orange-500 bg-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {answers[currentQuestion] === index && (
                        <div className="w-3 h-3 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="text-gray-900">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              {currentQuestion > 0 && (
                <button
                  onClick={() => setCurrentQuestion(currentQuestion - 1)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
                >
                  Previous
                </button>
              )}
              {currentQuestion < selectedQuiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestion(currentQuestion + 1)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-600 text-white rounded-xl hover:shadow-lg transition-shadow"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-shadow"
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <div className="bg-gradient-to-r from-orange-500 to-yellow-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-orange-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <ClipboardList className="w-8 h-8" />
            <div>
              <h1>Quizzes</h1>
              <p className="text-orange-100">Test your knowledge</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No quizzes available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz, index) => (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="inline-block px-3 py-1 bg-orange-100 text-orange-700 rounded-full mb-3">
                  {quiz.subject}
                </div>
                <h3 className="text-gray-900 mb-2">{quiz.title}</h3>
                <div className="space-y-2 mb-4 text-gray-600">
                  <p>Questions: {quiz.questions.length}</p>
                  <p>Duration: {quiz.duration} minutes</p>
                  <p>Total Marks: {quiz.totalMarks}</p>
                </div>
                <button
                  onClick={() => startQuiz(quiz)}
                  className="w-full py-3 px-4 bg-gradient-to-r from-orange-500 to-yellow-600 text-white rounded-xl hover:shadow-lg transition-shadow"
                >
                  Start Quiz
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
