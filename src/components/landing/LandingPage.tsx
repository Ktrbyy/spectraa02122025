import React from 'react';
import { 
  GraduationCap, 
  Video, 
  BookOpen, 
  Award, 
  Users, 
  CheckCircle,
  MessageCircle,
  ArrowRight,
  Play,
  Clock,
  TrendingUp,
  Star,
  Zap,
  Target,
  Heart,
  Shield
} from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onStudentLogin: () => void;
  onAdminLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStudentLogin, onAdminLogin }) => {
  const whatsappNumber = '919876543210'; // Replace with actual WhatsApp number
  const whatsappMessage = encodeURIComponent('Hi, I want to join Gravity Learning Platform!');
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const courses = [
    {
      title: 'JEE Main & Advanced',
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      features: ['Live Classes', '500+ Hours Content', 'Daily Practice'],
      icon: '🎯',
      gradient: 'from-blue-500 to-purple-600',
      students: '2,500+'
    },
    {
      title: 'NEET Preparation',
      subjects: ['Physics', 'Chemistry', 'Biology'],
      features: ['Expert Faculty', '300+ Mock Tests', 'Study Materials'],
      icon: '🏥',
      gradient: 'from-green-500 to-teal-600',
      students: '1,800+'
    },
    {
      title: 'Class 11 & 12 Boards',
      subjects: ['All Subjects', 'NCERT Solutions', 'Previous Papers'],
      features: ['Conceptual Learning', 'Doubt Clearing', 'Assignments'],
      icon: '📚',
      gradient: 'from-orange-500 to-red-600',
      students: '3,200+'
    },
    {
      title: 'Foundation (6-10)',
      subjects: ['All Subjects', 'Olympiad Prep', 'Skill Building'],
      features: ['Interactive Sessions', 'Fun Quizzes', 'Progress Tracking'],
      icon: '🌟',
      gradient: 'from-pink-500 to-purple-600',
      students: '4,500+'
    }
  ];

  const features = [
    {
      icon: Video,
      title: 'Live & Recorded Classes',
      description: 'Learn from India\'s best teachers with interactive live classes',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      icon: BookOpen,
      title: 'Study Materials',
      description: 'Comprehensive notes, PDFs, and practice questions',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      icon: Award,
      title: 'Mock Tests & Quizzes',
      description: 'Regular assessments to track your progress',
      gradient: 'from-green-500 to-green-600'
    },
    {
      icon: MessageCircle,
      title: 'Instant Doubt Support',
      description: 'Clear your doubts instantly via WhatsApp',
      gradient: 'from-orange-500 to-orange-600'
    },
    {
      icon: Target,
      title: 'Personalized Learning',
      description: 'Customized study plans based on your goals',
      gradient: 'from-pink-500 to-pink-600'
    },
    {
      icon: TrendingUp,
      title: 'Performance Analytics',
      description: 'Track your progress with detailed insights',
      gradient: 'from-indigo-500 to-indigo-600'
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Happy Students', icon: Users },
    { value: '50+', label: 'Expert Teachers', icon: Award },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '1000+', label: 'Hours of Content', icon: Clock }
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'JEE Advanced Rank 456',
      content: 'Gravity helped me achieve my dream. The live classes and doubt support were exceptional!',
      rating: 5
    },
    {
      name: 'Rahul Verma',
      role: 'NEET AIR 234',
      content: 'Best platform for NEET preparation. The mock tests were exactly like the real exam.',
      rating: 5
    },
    {
      name: 'Ananya Gupta',
      role: 'Class 12 - 98%',
      content: 'Amazing teachers and study materials. Scored 98% in boards thanks to Gravity!',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4 md:px-8 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 via-blue-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-gray-900">Gravity</h1>
              <p className="text-gray-500">Learn. Grow. Succeed.</p>
            </div>
          </motion.div>
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={onStudentLogin}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-xl transition-all transform hover:scale-105"
          >
            Student Login
          </motion.button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 py-20 md:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute top-40 left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg mb-6"
            >
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="text-gray-700">India's Fastest Growing Ed-Tech Platform</span>
            </motion.div>

            <h1 className="text-gray-900 mb-6 leading-tight">
              Transform Your Future with <br />
              <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent">
                Gravity Learning
              </span>
            </h1>
            
            <p className="text-gray-600 max-w-3xl mx-auto mb-10">
              Join thousands of students achieving their dreams with expert guidance, 
              personalized learning paths, and comprehensive study materials. Your success story starts here.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all"
              >
                <MessageCircle className="w-6 h-6" />
                Join via WhatsApp
                <ArrowRight className="w-5 h-5" />
              </motion.a>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onStudentLogin}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-purple-600 rounded-2xl shadow-xl hover:shadow-2xl transition-all border-2 border-purple-200"
              >
                <Play className="w-6 h-6" />
                Start Learning Free
              </motion.button>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg"
                >
                  <div className="flex justify-center mb-2">
                    <stat.icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="text-gray-900 mb-1">{stat.value}</div>
                  <p className="text-gray-600">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-gray-900 mb-4">Why Students Love Gravity</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Everything you need to excel in your academic journey, all in one platform
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all border border-gray-100"
              >
                <div className={`w-14 h-14 bg-gradient-to-r ${feature.gradient} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-gray-900 mb-4">Our Popular Courses</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Comprehensive programs designed by experts to help you achieve your goals
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {courses.map((course, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all overflow-hidden"
              >
                <div className={`h-2 bg-gradient-to-r ${course.gradient}`}></div>
                <div className="p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="text-5xl">{course.icon}</div>
                      <div>
                        <h3 className="text-gray-900 mb-2">{course.title}</h3>
                        <div className="flex items-center gap-2 text-gray-500">
                          <Users className="w-4 h-4" />
                          <span>{course.students} Students</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {course.subjects.map((subject, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-purple-50 text-purple-700 rounded-xl"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-3 mb-6">
                    {course.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-gray-700">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={onStudentLogin}
                    className={`w-full py-3 bg-gradient-to-r ${course.gradient} text-white rounded-xl hover:shadow-lg transition-all`}
                  >
                    Explore Course
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-gray-900 mb-4">Success Stories</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Hear from students who achieved their dreams with Gravity
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-8 shadow-lg"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <p className="text-gray-900">{testimonial.name}</p>
                  <p className="text-gray-600">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-white mb-6">Ready to Start Your Success Journey?</h2>
            <p className="text-purple-100 mb-10 max-w-2xl mx-auto">
              Join thousands of students who transformed their futures with Gravity. 
              Your dream career is just a click away!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-purple-600 rounded-2xl shadow-2xl hover:shadow-xl transition-all"
              >
                <MessageCircle className="w-6 h-6" />
                Chat with Us on WhatsApp
              </motion.a>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onStudentLogin}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-purple-900 text-white rounded-2xl shadow-2xl hover:shadow-xl transition-all"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-white">Gravity</span>
              </div>
              <p className="text-gray-400 mb-4 max-w-md">
                Empowering students to achieve excellence through personalized learning, 
                expert guidance, and comprehensive study materials.
              </p>
              <div className="flex gap-3">
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-gray-400">100% Secure Platform</span>
              </div>
            </div>

            <div>
              <h3 className="text-white mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={onStudentLogin} className="hover:text-white transition-colors">About Us</button></li>
                <li><button onClick={onStudentLogin} className="hover:text-white transition-colors">Courses</button></li>
                <li><button onClick={onStudentLogin} className="hover:text-white transition-colors">Contact</button></li>
                <li><a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white mb-4">Admin Access</h3>
              <button
                onClick={onAdminLogin}
                className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors flex items-center gap-2 border border-gray-700"
              >
                <Shield className="w-4 h-4" />
                Admin Login
              </button>
              <p className="text-gray-500 mt-3">
                For administrators only
              </p>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2025 Gravity Learning Platform. All rights reserved.</p>
            <p className="mt-2">Made with <Heart className="w-4 h-4 inline text-red-500" /> for Students</p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};
