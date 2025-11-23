import { Survey, Response, User, UserRole, Question } from '../types';

const STORAGE_KEYS = {
  USERS: 'sm_users',
  SURVEYS: 'sm_surveys',
  RESPONSES: 'sm_responses',
  CURRENT_USER: 'sm_current_user',
};

// --- Helper to simulate latency ---
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Initialization ---
const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const adminUser: User = {
      id: 'admin-1',
      username: 'Administrator',
      email: 'admin@example.com',
      role: UserRole.ADMIN,
    };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([adminUser]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SURVEYS)) {
    localStorage.setItem(STORAGE_KEYS.SURVEYS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.RESPONSES)) {
    localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify([]));
  }
};

initializeStorage();

// --- User Services ---
export const getUsers = (): User[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
};

export const registerUser = async (username: string, email: string, role: UserRole = UserRole.USER): Promise<User> => {
  await delay(500);
  const users = getUsers();
  if (users.find(u => u.email === email)) {
    throw new Error("User already exists");
  }
  const newUser: User = {
    id: crypto.randomUUID(),
    username,
    email,
    role,
  };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return newUser;
};

export const loginUser = async (email: string): Promise<User> => {
  await delay(500);
  const users = getUsers();
  const user = users.find(u => u.email === email);
  if (!user) throw new Error("Invalid credentials");
  return user;
};

export const deleteUser = async (userId: string): Promise<void> => {
    await delay(300);
    let users = getUsers();
    users = users.filter(u => u.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

// --- Survey Services ---
export const getSurveys = async (): Promise<Survey[]> => {
  await delay(300);
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SURVEYS) || '[]');
};

export const getSurveyById = async (id: string): Promise<Survey | undefined> => {
  await delay(200);
  const surveys = await getSurveys();
  return surveys.find(s => s.id === id);
};

export const saveSurvey = async (survey: Survey): Promise<void> => {
  await delay(500);
  const surveys = await getSurveys();
  const index = surveys.findIndex(s => s.id === survey.id);
  
  // Ensure theme defaults
  if (!survey.theme) {
    survey.theme = {
      primaryColor: '#0ea5e9',
      backgroundColor: '#ffffff',
      fontFamily: 'sans'
    };
  }

  if (index >= 0) {
    surveys[index] = survey;
  } else {
    surveys.push(survey);
  }
  localStorage.setItem(STORAGE_KEYS.SURVEYS, JSON.stringify(surveys));
};

export const deleteSurvey = async (id: string): Promise<void> => {
  await delay(300);
  let surveys = await getSurveys();
  surveys = surveys.filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.SURVEYS, JSON.stringify(surveys));
};

// --- Response Services ---
export const submitResponse = async (response: Response): Promise<void> => {
  await delay(600);
  const responses: Response[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || '[]');
  responses.push(response);
  localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify(responses));
};

export const getResponsesBySurveyId = async (surveyId: string): Promise<Response[]> => {
  await delay(300);
  const responses: Response[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || '[]');
  return responses.filter(r => r.surveyId === surveyId);
};

export const getAllResponses = async (): Promise<Response[]> => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || '[]');
};