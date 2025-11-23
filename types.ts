export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export enum QuestionType {
  TEXT = 'text',
  MULTIPLE_CHOICE = 'multiple_choice',
  CHECKBOX = 'checkbox',
  RATING = 'rating',
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  required: boolean;
  options?: QuestionOption[]; // For choice-based questions
}

export interface SurveyTheme {
  primaryColor: string;
  backgroundColor: string;
  fontFamily: 'sans' | 'serif' | 'mono';
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  createdAt: number;
  status: 'draft' | 'published' | 'closed';
  questions: Question[];
  theme?: SurveyTheme;
}

export interface Answer {
  questionId: string;
  value: string | string[]; // string for text/radio, string[] for checkbox
}

export interface Response {
  id: string;
  surveyId: string;
  submittedAt: number;
  answers: Answer[];
}