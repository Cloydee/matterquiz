import React from 'react';
import type { MatchingQuestionSet, UserMatchingAnswers } from '../types';
import { CheckIcon, CrossIcon } from './Icons';

interface MatchingQuestionCardProps {
  questions: MatchingQuestionSet;
  userAnswers: UserMatchingAnswers;
  isSubmitted: boolean;
  onSelectAnswer: (columnAId: number, columnBId: string) => void;
}

const MatchingQuestionCard: React.FC<MatchingQuestionCardProps> = ({
  questions,
  userAnswers,
  isSubmitted,
  onSelectAnswer,
}) => {
  return (
    <div className="bg-slate-800 p-5 sm:p-6 rounded-lg shadow-xl border border-slate-700 transition-all duration-300">
      <h2 className="text-xl font-bold text-sky-400 mb-2">{questions.title}</h2>
      <p className="text-slate-400 mb-6">{questions.directions}</p>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Column A */}
        <div className="flex-1 space-y-4">
          <h3 className="font-bold text-lg text-slate-300 border-b border-slate-600 pb-2">Column A</h3>
          {questions.columnA.map((itemA) => {
            const userAnswer = userAnswers[itemA.id];
            const correctAnswer = questions.correctAnswers[itemA.id];
            const isCorrect = userAnswer === correctAnswer;
            
            let borderColor = 'border-slate-600 focus:border-sky-500 focus:ring-sky-500';
            if (isSubmitted) {
                if (isCorrect) {
                    borderColor = 'border-green-500';
                } else {
                    borderColor = 'border-red-500';
                }
            }

            return (
              <div key={itemA.id} className="flex items-center gap-4">
                <span className="font-bold text-slate-300">{itemA.id}.</span>
                <p className="flex-grow text-slate-300">{itemA.text}</p>
                <div className="relative flex items-center">
                  <select
                    value={userAnswer || ''}
                    onChange={(e) => onSelectAnswer(itemA.id, e.target.value)}
                    disabled={isSubmitted}
                    className={`w-24 bg-slate-700 border text-slate-200 rounded-md py-2 px-3 focus:outline-none focus:ring-1 transition-colors ${borderColor}`}
                    aria-label={`Select answer for: ${itemA.text}`}
                  >
                    <option value="" disabled>Select...</option>
                    {questions.columnB.map((itemB) => (
                      <option key={itemB.id} value={itemB.id}>{itemB.id}</option>
                    ))}
                  </select>
                  {isSubmitted && (
                    <div className="absolute right-[-30px]">
                      {isCorrect ? <CheckIcon /> : <CrossIcon />}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Column B */}
        <div className="flex-1 md:border-l md:border-slate-700 md:pl-8">
            <h3 className="font-bold text-lg text-slate-300 border-b border-slate-600 pb-2">Column B</h3>
            <ul className="space-y-3 mt-4">
                {questions.columnB.map((itemB) => (
                    <li key={itemB.id} className="flex gap-4">
                        <span className="font-bold text-slate-300">{itemB.id}.</span>
                        <p className="text-slate-400">{itemB.text}</p>
                    </li>
                ))}
            </ul>
        </div>
      </div>
    </div>
  );
};

export default MatchingQuestionCard;
