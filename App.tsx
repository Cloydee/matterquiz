import React, { useState, useCallback, useMemo } from 'react';
import { QUIZ_QUESTIONS, MATCHING_QUESTIONS } from './constants';
import type { UserAnswers, UserMatchingAnswers } from './types';
import QuestionCard from './components/QuestionCard';
import MatchingQuestionCard from './components/MatchingQuestionCard';
import TeacherDashboard from './components/TeacherDashboard';
import { saveQuizResult } from './googleSheetsApi';

function App() {
  const [userInfo, setUserInfo] = useState({
    name: '',
    grade: '',
    section: '',
    date: '',
  });
  const [quizStarted, setQuizStarted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [matchingAnswers, setMatchingAnswers] = useState<UserMatchingAnswers>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Teacher state
  const [isTeacherView, setIsTeacherView] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');

  const handleUserInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserInfo(prev => ({ ...prev, [name]: value }));
  };

  const isUserInfoComplete = useMemo(() => {
    return Object.values(userInfo).every(field => typeof field === 'string' && field.trim() !== '');
  }, [userInfo]);

  const handleStartQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUserInfoComplete) {
      setQuizStarted(true);
    }
  };

  const handleTeacherLoginClick = () => {
    setShowPasswordPrompt(true);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === '1234') {
      setIsTeacherView(true);
      setShowPasswordPrompt(false);
      setPasswordInput('');
    } else {
      alert('Incorrect password.');
      setPasswordInput('');
    }
  };

  const handleLogout = () => {
    setIsTeacherView(false);
    handleReset();
  };

  const handleSelectAnswer = useCallback((questionId: number, answerIndex: number) => {
    if (isSubmitted) return;
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  }, [isSubmitted]);

  const handleSelectMatchingAnswer = useCallback((columnAId: number, columnBId: string) => {
    if (isSubmitted) return;
    setMatchingAnswers(prev => ({
      ...prev,
      [columnAId]: columnBId
    }));
  }, [isSubmitted]);

  const totalQuestions = useMemo(() =>
    QUIZ_QUESTIONS.length + MATCHING_QUESTIONS.columnA.length,
    []);

  const score = useMemo(() => {
    // Score calculation should happen regardless of submission status for real-time saving
    let calculatedScore = 0;
    QUIZ_QUESTIONS.forEach(question => {
      if (userAnswers[question.id] === question.correctAnswerIndex) {
        calculatedScore++;
      }
    });
    MATCHING_QUESTIONS.columnA.forEach(itemA => {
      if (matchingAnswers[itemA.id] === MATCHING_QUESTIONS.correctAnswers[itemA.id]) {
        calculatedScore++;
      }
    });
    return calculatedScore;
  }, [userAnswers, matchingAnswers]);

  const allQuestionsAnswered = useMemo(() =>
    (Object.keys(userAnswers).length + Object.keys(matchingAnswers).length) === totalQuestions,
    [userAnswers, matchingAnswers, totalQuestions]
  );

  const handleSubmit = async () => {
    if (!allQuestionsAnswered) {
      alert("Please answer all questions before submitting.");
      return;
    }
    setIsSubmitting(true);
    try {
      await saveQuizResult({
        userInfo,
        score,
        totalQuestions,
        userAnswers,
        matchingAnswers
      });
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Submission failed:", error);
      alert(`There was an error submitting your quiz.\n\n${error instanceof Error ? error.message : 'Please check the console for details.'}\n\nPlease ensure you have correctly set up the backend by following the INSTRUCTIONS.md file.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setUserAnswers({});
    setMatchingAnswers({});
    setIsSubmitted(false);
    setUserInfo({ name: '', grade: '', section: '', date: '' });
    setQuizStarted(false);
    setIsTeacherView(false);
    setShowPasswordPrompt(false);
    setPasswordInput('');
  };

  if (isTeacherView) {
    return <TeacherDashboard onLogout={handleLogout} />;
  }

  if (!quizStarted) {
    return (
      <>
        <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 font-sans">
          <div className="w-full max-w-md mx-auto bg-slate-800 p-8 rounded-lg shadow-2xl border border-slate-700">
            <header className="text-center mb-8">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
                Matter & Energy Quiz
              </h1>
              <p className="text-slate-400 mt-2">Please enter your details to begin.</p>
            </header>
            <form onSubmit={handleStartQuiz} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                <input type="text" name="name" id="name" value={userInfo.name} onChange={handleUserInfoChange} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="grade" className="block text-sm font-medium text-slate-300 mb-2">Grade</label>
                  <input type="text" name="grade" id="grade" value={userInfo.grade} onChange={handleUserInfoChange} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" required />
                </div>
                <div>
                  <label htmlFor="section" className="block text-sm font-medium text-slate-300 mb-2">Section</label>
                  <input type="text" name="section" id="section" value={userInfo.section} onChange={handleUserInfoChange} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" required />
                </div>
              </div>
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-slate-300 mb-2">Date</label>
                <input type="date" name="date" id="date" value={userInfo.date} onChange={handleUserInfoChange} className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" required />
              </div>
              <button
                type="submit"
                disabled={!isUserInfoComplete}
                className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:text-slate-400 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg text-lg mt-4"
              >
                Start Quiz
              </button>
            </form>
            <div className="text-center mt-6">
                <button
                    onClick={handleTeacherLoginClick}
                    className="text-slate-400 hover:text-sky-400 text-sm font-medium transition-colors"
                >
                    Log in as Teacher
                </button>
            </div>
          </div>
        </div>

        {showPasswordPrompt && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <div className="bg-slate-800 p-8 rounded-lg shadow-2xl border border-slate-700 w-full max-w-sm">
                <h2 className="text-2xl font-bold text-center text-sky-400 mb-6">Teacher Login</h2>
                <form onSubmit={handlePasswordSubmit}>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="flex justify-end gap-4 mt-6">
                        <button
                            type="button"
                            onClick={() => {
                                setShowPasswordPrompt(false);
                                setPasswordInput('');
                            }}
                            className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                        >
                            Log In
                        </button>
                    </div>
                </form>
                </div>
            </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans">
      <main className="w-full max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
            Matter & Energy Quiz
          </h1>
          <p className="text-slate-400 mt-2 text-base sm:text-lg">Test your knowledge of core science principles.</p>
        </header>

        {isSubmitted && (
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-lg shadow-2xl mb-8 sticky top-4 z-10">
            <h2 className="text-2xl font-bold mb-2 text-center">Quiz Submitted!</h2>
            <p className="text-4xl font-extrabold mb-4 text-center">
              <span className="text-sky-400">{score}</span>
              <span className="text-slate-500"> / {totalQuestions}</span>
            </p>
            <div className="w-full bg-slate-700 rounded-full h-4 mb-6">
              <div
                className="bg-gradient-to-r from-sky-500 to-cyan-400 h-4 rounded-full transition-all duration-500"
                style={{ width: `${(score / totalQuestions) * 100}%` }}
              ></div>
            </div>
            <div className="text-left border-t border-slate-700 pt-4 mb-6">
              <h3 className="text-lg font-bold text-slate-300 mb-3">Quiz Report For:</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <p className="text-slate-400 font-semibold">Name:</p><p className="text-slate-200">{userInfo.name}</p>
                <p className="text-slate-400 font-semibold">Grade & Section:</p><p className="text-slate-200">{userInfo.grade} - {userInfo.section}</p>
                <p className="text-slate-400 font-semibold">Date:</p><p className="text-slate-200">{new Date(userInfo.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
              </div>
            </div>
            <div className="text-center">
              <button
                onClick={handleReset}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-6 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-800"
              >
                Take New Quiz
              </button>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {QUIZ_QUESTIONS.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              userAnswerIndex={userAnswers[question.id]}
              isSubmitted={isSubmitted}
              onSelectAnswer={handleSelectAnswer}
            />
          ))}

          <MatchingQuestionCard
            questions={MATCHING_QUESTIONS}
            userAnswers={matchingAnswers}
            isSubmitted={isSubmitted}
            onSelectAnswer={handleSelectMatchingAnswer}
          />

        </div>

        {!isSubmitted && (
          <div className="mt-8 text-center">
            <button
              onClick={handleSubmit}
              disabled={!allQuestionsAnswered || isSubmitting}
              className="bg-sky-600 hover:bg-sky-700 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:text-slate-400 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg text-lg"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
