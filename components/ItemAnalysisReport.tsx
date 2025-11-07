import React, { useMemo, useState, useEffect } from 'react';
import { QUIZ_QUESTIONS, MATCHING_QUESTIONS } from '../constants';
import type { StudentResponse } from '../types';
import { getQuizResults } from '../googleSheetsApi';

const getDifficulty = (p: number) => {
  if (p > 0.8) return { text: 'Very Easy', color: 'text-cyan-400', recommendation: 'Revise (too easy)' };
  if (p > 0.6) return { text: 'Easy', color: 'text-green-400', recommendation: 'Acceptable' };
  if (p > 0.4) return { text: 'Average', color: 'text-yellow-400', recommendation: 'Good item' };
  if (p > 0.2) return { text: 'Difficult', color: 'text-orange-400', recommendation: 'Acceptable' };
  return { text: 'Very Difficult', color: 'text-red-500', recommendation: 'Revise (too hard)' };
};

const getDiscrimination = (d: number) => {
  if (d >= 0.4) return { text: 'Excellent', color: 'text-green-400', recommendation: 'Excellent item' };
  if (d >= 0.3) return { text: 'Good', color: 'text-yellow-400', recommendation: 'Good item' };
  if (d >= 0.2) return { text: 'Fair', color: 'text-orange-400', recommendation: 'May be revised' };
  if (d >= 0) return { text: 'Poor', color: 'text-red-500', recommendation: 'Revise or discard' };
  return { text: 'Negative', color: 'text-red-700', recommendation: 'Discriminates in the wrong direction — discard' };
};

const getDistractorEfficiency = (eff: number) => {
    if (eff > 75) return { text: 'Excellent', color: 'text-green-400' };
    if (eff > 50) return { text: 'Good', color: 'text-yellow-400' };
    if (eff > 25) return { text: 'Fair', color: 'text-orange-400' };
    return { text: 'Poor', color: 'text-red-500' };
};

const ItemAnalysisReport: React.FC = () => {
    const [studentData, setStudentData] = useState<StudentResponse[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const results = await getQuizResults();
                setStudentData(results);
            } catch (err) {
                 if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError('An unknown error occurred while fetching data.');
                }
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const analysisResults = useMemo(() => {
        if (!studentData || studentData.length === 0) return null;

        const N = studentData.length;
        const sortedStudents = [...studentData].sort((a, b) => b.score - a.score);
        const groupSize = Math.max(1, Math.floor(N * 0.27)); // Ensure group size is at least 1 if there are students
        const upperGroup = sortedStudents.slice(0, groupSize);
        const lowerGroup = sortedStudents.slice(-groupSize);
        const n = upperGroup.length;

        const mcAnalysis = QUIZ_QUESTIONS.map(q => {
            const R = studentData.filter(s => s.answers[q.id] === q.correctAnswerIndex).length;
            const P = N > 0 ? R / N : 0;

            const U = upperGroup.filter(s => s.answers[q.id] === q.correctAnswerIndex).length;
            const L = lowerGroup.filter(s => s.answers[q.id] === q.correctAnswerIndex).length;
            const D = n > 0 ? (U - L) / n : 0;

            const distractors = q.options.map((option, index) => {
                if (index === q.correctAnswerIndex) return null;
                const chosenByCount = studentData.filter(s => s.answers[q.id] === index).length;
                const isFunctioning = N > 0 && chosenByCount / N >= 0.05;
                return { text: option, chosenByCount, isFunctioning };
            }).filter(Boolean);
            
            const functioningDistractors = distractors.filter(d => d!.isFunctioning).length;
            const totalDistractors = q.options.length - 1;
            const distractorEfficiency = totalDistractors > 0 ? (functioningDistractors / totalDistractors) * 100 : 0;

            return {
                id: `mc-${q.id}`,
                text: q.text,
                P, U, L, R, D,
                distractors: distractors as { text: string; chosenByCount: number; isFunctioning: boolean; }[],
                distractorEfficiency
            };
        });

        const matchingAnalysis = MATCHING_QUESTIONS.columnA.map(itemA => {
            const correctAnswer = MATCHING_QUESTIONS.correctAnswers[itemA.id];
            const R = studentData.filter(s => s.matchingAnswers[itemA.id] === correctAnswer).length;
            const P = N > 0 ? R / N : 0;

            const U = upperGroup.filter(s => s.matchingAnswers[itemA.id] === correctAnswer).length;
            const L = lowerGroup.filter(s => s.matchingAnswers[itemA.id] === correctAnswer).length;
            const D = n > 0 ? (U - L) / n : 0;

            return {
                id: `match-${itemA.id}`,
                text: itemA.text,
                P, U, L, R, D
            };
        });

        return { mc: mcAnalysis, matching: matchingAnalysis, N, groupSize };
    }, [studentData]);

    if (isLoading) {
        return <div className="text-center p-10 bg-slate-800 rounded-lg">
            <p className="text-lg font-semibold text-sky-400 animate-pulse">Loading analysis data...</p>
        </div>;
    }
    
    if (error) {
        return <div className="bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-2">Error Fetching Data</h3>
            <p className="mb-4">{error}</p>
            <p className="text-sm text-red-400">Please ensure you have correctly set up the backend by following the `INSTRUCTIONS.md` file. Check that the Google Apps Script URL is correct in `googleSheetsApi.ts` and that the script has been deployed with the correct permissions ("Who has access: Anyone").</p>
        </div>;
    }

    if (!analysisResults) {
         return <div className="text-center p-10 bg-slate-800 rounded-lg">
            <h3 className="text-xl font-bold text-slate-300 mb-2">No Data Available</h3>
            <p className="text-slate-400">No student responses have been submitted yet. Once students take the quiz, the analysis will appear here.</p>
        </div>;
    }

    return (
        <div className="space-y-8">
            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-sm">
                <p className="text-slate-300">Analysis based on <span className="font-bold text-sky-400">{analysisResults.N}</span> student response(s).</p>
                <p className="text-slate-400">Upper & Lower groups consist of the top and bottom 27% (<span className="font-bold text-sky-400">{analysisResults.groupSize}</span> students each).</p>
            </div>
            {/* MC Questions */}
            <section>
                <h2 className="text-2xl font-bold text-sky-400 mb-4 border-b border-slate-700 pb-2">Multiple Choice Analysis</h2>
                <div className="space-y-6">
                    {analysisResults.mc.map(res => {
                        const difficulty = getDifficulty(res.P);
                        const discrimination = getDiscrimination(res.D);
                        const distractorInfo = getDistractorEfficiency(res.distractorEfficiency);

                        return (
                            <div key={res.id} className="bg-slate-800 p-5 rounded-lg border border-slate-700">
                                <p className="text-lg font-semibold mb-4"><span className="font-bold mr-2">{res.id.split('-')[1]}.</span>{res.text}</p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 text-center">
                                    <div className="bg-slate-700/50 p-3 rounded-md">
                                        <p className="text-sm font-bold text-slate-400">Difficulty (P)</p>
                                        <p className={`text-2xl font-extrabold ${difficulty.color}`}>{res.P.toFixed(2)}</p>
                                        <p className={`text-sm font-semibold ${difficulty.color}`}>{difficulty.text}</p>
                                        <p className="text-xs text-slate-500">({res.R} / {analysisResults.N} correct)</p>
                                    </div>
                                    <div className="bg-slate-700/50 p-3 rounded-md">
                                        <p className="text-sm font-bold text-slate-400">Discrimination (D)</p>
                                        <p className={`text-2xl font-extrabold ${discrimination.color}`}>{res.D.toFixed(2)}</p>
                                        <p className={`text-sm font-semibold ${discrimination.color}`}>{discrimination.recommendation}</p>
                                        <p className="text-xs text-slate-500">(U: {res.U}, L: {res.L})</p>
                                    </div>
                                    <div className="bg-slate-700/50 p-3 rounded-md">
                                        <p className="text-sm font-bold text-slate-400">Distractor Efficiency</p>
                                        <p className={`text-2xl font-extrabold ${distractorInfo.color}`}>{res.distractorEfficiency.toFixed(0)}%</p>
                                        <p className={`text-sm font-semibold ${distractorInfo.color}`}>{distractorInfo.text}</p>
                                        <p className="text-xs text-slate-500">({res.distractors.filter(d => d.isFunctioning).length} / {res.distractors.length} working)</p>

                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-slate-300 mb-2">Distractor Breakdown:</h4>
                                    <ul className="space-y-1 text-xs">
                                        {res.distractors.map((d, i) => (
                                            <li key={i} className={`p-2 rounded ${d.isFunctioning ? 'bg-slate-700' : 'bg-slate-700/50 text-slate-500'}`}>
                                                "{d.text}" was chosen by <span className="font-bold">{d.chosenByCount}</span> students. {d.isFunctioning ? <span className="text-green-400 font-semibold">(Functioning)</span> : <span className="text-red-500 font-semibold">(Not Functioning)</span>}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </section>
            {/* Matching Questions */}
            <section>
                <h2 className="text-2xl font-bold text-sky-400 mb-4 border-b border-slate-700 pb-2">Matching Type Analysis</h2>
                 <div className="space-y-6">
                    {analysisResults.matching.map(res => {
                        const difficulty = getDifficulty(res.P);
                        const discrimination = getDiscrimination(res.D);

                        return (
                             <div key={res.id} className="bg-slate-800 p-5 rounded-lg border border-slate-700">
                                <p className="text-lg font-semibold mb-4"><span className="font-bold mr-2">{res.id.split('-')[1]}.</span>{res.text}</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                                    <div className="bg-slate-700/50 p-3 rounded-md">
                                        <p className="text-sm font-bold text-slate-400">Difficulty (P)</p>
                                        <p className={`text-2xl font-extrabold ${difficulty.color}`}>{res.P.toFixed(2)}</p>
                                        <p className={`text-sm font-semibold ${difficulty.color}`}>{difficulty.text}</p>
                                        <p className="text-xs text-slate-500">({res.R} / {analysisResults.N} correct)</p>
                                    </div>
                                    <div className="bg-slate-700/50 p-3 rounded-md">
                                        <p className="text-sm font-bold text-slate-400">Discrimination (D)</p>
                                        <p className={`text-2xl font-extrabold ${discrimination.color}`}>{res.D.toFixed(2)}</p>
                                        <p className={`text-sm font-semibold ${discrimination.color}`}>{discrimination.recommendation}</p>
                                        <p className="text-xs text-slate-500">(U: {res.U}, L: {res.L})</p>
                                    </div>
                                </div>
                             </div>
                        )
                    })}
                </div>
            </section>
        </div>
    );
};

export default ItemAnalysisReport;
