import React from 'react';
import { QUIZ_QUESTIONS, MATCHING_QUESTIONS } from '../constants';

const ItemKeyView: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Multiple Choice Analysis */}
      <section>
        <h2 className="text-2xl font-bold text-sky-400 mb-4 border-b border-slate-700 pb-2">Multiple Choice Questions</h2>
        <div className="space-y-6">
          {QUIZ_QUESTIONS.map((question) => (
            <div key={question.id} className="bg-slate-800 p-5 rounded-lg border border-slate-700">
              <p className="text-lg font-semibold mb-3">
                <span className="font-bold mr-2">{question.id}.</span>{question.text}
              </p>
              <ul className="space-y-2 text-sm sm:text-base">
                {question.options.map((option, index) => {
                  const isCorrect = index === question.correctAnswerIndex;
                  return (
                    <li key={index} className={`p-3 rounded-md flex items-start ${isCorrect ? 'bg-green-500/20 text-green-300' : 'text-slate-400'}`}>
                       {isCorrect && <span className="font-bold mr-3 text-lg">✓</span>}
                       <span className={!isCorrect ? 'ml-8' : ''}>{option}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Matching Type Analysis */}
      <section>
        <h2 className="text-2xl font-bold text-sky-400 mb-4 border-b border-slate-700 pb-2">{MATCHING_QUESTIONS.title} - Answer Key</h2>
        <div className="bg-slate-800 p-5 rounded-lg border border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold text-lg text-slate-300 pb-2 mb-2">Column A & Correct Answers</h3>
               {MATCHING_QUESTIONS.columnA.map(itemA => {
                  const correctBId = MATCHING_QUESTIONS.correctAnswers[itemA.id];
                  const correctBItem = MATCHING_QUESTIONS.columnB.find(itemB => itemB.id === correctBId);
                  return (
                     <div key={itemA.id} className="mb-4 text-sm border-b border-slate-700 pb-3 last:border-b-0 last:pb-0">
                       <p className="text-slate-200"><span className="font-bold">{itemA.id}.</span> {itemA.text}</p>
                       <p className="text-green-400 pl-4 mt-1">→ <span className="font-bold">{correctBId}.</span> {correctBItem?.text}</p>
                     </div>
                  )
               })}
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-300 pb-2 mb-2">Column B Options</h3>
              <ul className="space-y-2 mt-4">
                {MATCHING_QUESTIONS.columnB.map(itemB => (
                  <li key={itemB.id} className="text-slate-400 text-sm">
                    <span className="font-bold">{itemB.id}.</span> {itemB.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ItemKeyView;
