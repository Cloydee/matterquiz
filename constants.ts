import type { Question, MatchingQuestionSet } from './types';

export const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "When an inflated balloon is placed under the sun, it expands. Which concept best explains this change?",
    options: [
      "Matter has mass and occupies space",
      "Heat increases the kinetic energy of gas particles",
      "Air becomes lighter when heated",
      "The balloon absorbs sunlight directly",
    ],
    correctAnswerIndex: 1,
    skill: "Application — applying kinetic molecular theory to real-world phenomena",
  },
  {
    id: 2,
    text: "Ice floats on water because:",
    options: [
      "Ice is colder than water",
      "Ice molecules move slower than water molecules",
      "The density of ice is less than that of water",
      "Water pushes ice upward by capillary action",
    ],
    correctAnswerIndex: 2,
    skill: "Analysis — comparing densities and molecular structure",
  },
  {
    id: 3,
    text: "A perfume sprayed in one corner of the room can be smelled across the room after a few seconds. What process explains this?",
    options: [
      "Evaporation",
      "Diffusion",
      "Condensation",
      "Sublimation",
    ],
    correctAnswerIndex: 1,
    skill: "Understanding and applying particle movement principles",
  },
  {
    id: 4,
    text: "Which observation best shows a chemical property rather than a physical property?",
    options: [
      "Melting of wax",
      "Dissolving sugar in water",
      "Rusting of iron",
      "Breaking of glass",
    ],
    correctAnswerIndex: 2,
    skill: "Analysis — distinguishing physical vs. chemical change",
  },
  {
    id: 5,
    text: "A student claims that “gas has no mass because it cannot be seen.” What is the best way to test this claim?",
    options: [
      "Measure the volume of the gas",
      "Weigh a balloon before and after inflation",
      "Observe the color of the gas",
      "Measure the temperature of the gas",
    ],
    correctAnswerIndex: 1,
    skill: "Evaluation — designing an experiment to verify a property",
  },
    {
    id: 6,
    text: "When salt is dissolved in water, the salt seems to disappear. Which best explains this?",
    options: [
      "The salt evaporates into air",
      "The salt changes into gas",
      "The salt particles are evenly distributed among water molecules",
      "The salt particles melt",
    ],
    correctAnswerIndex: 2,
    skill: "Understanding and analysis — interpreting particle-level changes",
  },
  {
    id: 7,
    text: "Why does metal feel colder to touch than wood, even when both are at room temperature?",
    options: [
      "Metal has less heat",
      "Metal conducts heat away from your hand faster",
      "Wood generates heat",
      "Your hand cools down slower on wood",
    ],
    correctAnswerIndex: 1,
    skill: "Application — linking heat transfer to material properties",
  },
  {
    id: 8,
    text: "A scientist compresses a gas inside a cylinder and notices the temperature rising. What does this show about the relationship between pressure and temperature?",
    options: [
      "Increasing pressure decreases temperature",
      "Increasing pressure increases particle movement and temperature",
      "Pressure and temperature are unrelated",
      "The gas changes into a liquid when heated",
    ],
    correctAnswerIndex: 1,
    skill: "Analysis — applying gas law principles",
  },
  {
    id: 9,
    text: "Which situation shows a change in state without a change in chemical composition?",
    options: [
      "Wood burning into ashes",
      "Ice melting into water",
      "Iron rusting",
      "Baking a cake",
    ],
    correctAnswerIndex: 1,
    skill: "Analysis — identifying physical change",
  },
  {
    id: 10,
    text: "A teacher heats two different metals equally, and one expands more than the other. What can be inferred about the metals?",
    options: [
      "Both have equal thermal expansion",
      "One metal has a higher coefficient of expansion",
      "The metal that expanded more is denser",
      "Heat transfer was unequal",
    ],
    correctAnswerIndex: 1,
    skill: "Evaluation — inferring material property from observed behavior",
  },
];

export const MATCHING_QUESTIONS: MatchingQuestionSet = {
  title: "Matching Type: Properties of Matter",
  directions: "Match Column A (situations or descriptions) with the correct concept or explanation in Column B. Select the letter of your answer.",
  columnA: [
    { id: 1, text: "A cold soft drink can “sweats” when left on a table." },
    { id: 2, text: "A gas-filled balloon bursts when pricked with a needle." },
    { id: 3, text: "An aluminum rod becomes longer when heated." },
    { id: 4, text: "Ice floats on water." },
    { id: 5, text: "The smell of freshly baked bread spreads across the room." },
  ],
  columnB: [
    { id: 'A', text: "Expansion due to heat" },
    { id: 'B', text: "Condensation of water vapor" },
    { id: 'C', text: "Density difference between liquid and solid water" },
    { id: 'D', text: "Gas pressure is distributed evenly in all directions" },
    { id: 'E', text: "Diffusion of gas molecules" },
  ],
  correctAnswers: {
    1: 'B',
    2: 'D',
    3: 'A',
    4: 'C',
    5: 'E',
  },
};
