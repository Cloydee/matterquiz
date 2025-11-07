import React from 'react';
import type { Question } from '../types';
import { CheckIcon, CrossIcon } from './Icons';

interface QuestionCardProps {
  question: Question;
  userAnswerIndex?: number;
  isSubmitted: boolean;
  onSelectAnswer: (questionId: number, answerIndex: number) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  userAnswerIndex,
  isSubmitted,
  onSelectAnswer
}) => {
  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-slate-800 p-5 sm:p-6 rounded-lg shadow-xl border border-slate-700 transition-all duration-300">
      <p className="text-lg font-semibold leading-relaxed mb-5">
        <span className="text-sky-400 font-bold mr-2">{question.id}.</span>
        {question.text}
      </p>
      <div className="flex flex-col gap-3">
        {question.options.map((option, index) => {
          const isCorrect = index === question.correctAnswerIndex;
          const isUserChoice = index === userAnswerIndex;

          let optionStyle = 'border-slate-600 hover:bg-slate-700 hover:border-sky-500 focus:border-sky-500';

          if (isSubmitted) {
            if (isCorrect) {
              optionStyle = 'bg-green-500/20 border-green-500 text-green-300';
            } else if (isUserChoice && !isCorrect) {
              optionStyle = 'bg-red-500/20 border-red-500 text-red-300';
            } else {
              optionStyle = 'border-slate-700 text-slate-400';
            }
          } else if (isUserChoice) {
            optionStyle = 'bg-sky-600 border-sky-500 text-white';
          }

          return (
            <button
              key={index}
              onClick={() => onSelectAnswer(question.id, index)}
              disabled={isSubmitted}
              className={`w-full text-left p-3 rounded-md border text-base transition-all duration-200 flex items-center justify-between group ${optionStyle} ${!isSubmitted && 'cursor-pointer'}`}
            >
              <div className="flex items-center">
                <div className={`mr-4 h-8 w-8 flex-shrink-0 flex items-center justify-center rounded-md font-bold ${isUserChoice && !isSubmitted ? 'bg-sky-700 text-white' : 'bg-slate-700 text-slate-300' } group-hover:bg-sky-700 group-hover:text-white transition-colors`}>
                  {optionLetters[index]}
                </div>
                <span>{option}</span>
              </div>
              {isSubmitted && isUserChoice && (
                isCorrect ? <CheckIcon /> : <CrossIcon />
              )}
               {isSubmitted && !isUserChoice && isCorrect && (
                <CheckIcon />
              )}
            </button>
          );
        })}
      </div>
      {isSubmitted && (
        <div className="mt-4 p-3 bg-slate-900/50 rounded-md text-sm">
          <p className="font-bold text-slate-300">Skill:</p>
          <p className="text-slate-400">{question.skill}</p>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
