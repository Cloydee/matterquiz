// Fix: Removed the import statement that was importing types from this file itself,
// which caused declaration conflicts.

export interface UserInfo {
  name: string;
  grade: string;
  section: string;
  date: string;
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  skill: string;
}

export type UserAnswers = {
  [questionId: number]: number; // key is questionId, value is the selected option index
};

// New types for Matching Quiz
export interface ColumnAItem {
  id: number;
  text: string;
}

export interface ColumnBItem {
  id: string; // 'A', 'B', 'C', etc.
  text: string;
}

export interface MatchingQuestionSet {
  title: string;
  directions: string;
  columnA: ColumnAItem[];
  columnB: ColumnBItem[];
  correctAnswers: { [columnAId: number]: string };
}

export type UserMatchingAnswers = {
  [columnAId: number]: string; // key is column A id, value is the selected column B id (letter)
};

// Type for sample student data
export interface StudentResponse {
  studentId: number;
  score: number;
  answers: UserAnswers;
  matchingAnswers: UserMatchingAnswers;
}
