import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface OnboardingState {
  academic_level: 'university' | 'high_school' | null;
  field: string | null;
  interests: string[];
  hobbies: string[];
  preferred_formats: string[];
  country: string | null;
  city: string | null;
  graduation_year: number;
}

export type OnboardingAction =
  | { type: 'SET_ACADEMIC_LEVEL'; payload: 'university' | 'high_school' | null }
  | { type: 'SET_FIELD'; payload: string | null }
  | { type: 'SET_INTERESTS'; payload: string[] }
  | { type: 'SET_HOBBIES'; payload: string[] }
  | { type: 'SET_PREFERRED_FORMATS'; payload: string[] }
  | { type: 'SET_LOCATION'; payload: { country: string | null; city: string | null } }
  | { type: 'SET_GRADUATION_YEAR'; payload: number }
  | { type: 'RESET_STORE' };

const initialYear = new Date().getFullYear();
const defaultYear = (initialYear >= 2025 && initialYear <= 2035) ? initialYear : 2026;

const initialState: OnboardingState = {
  academic_level: null,
  field: null,
  interests: [],
  hobbies: [],
  preferred_formats: [],
  country: null,
  city: null,
  graduation_year: defaultYear,
};

function onboardingReducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case 'SET_ACADEMIC_LEVEL':
      return { ...state, academic_level: action.payload };
    case 'SET_FIELD':
      return { ...state, field: action.payload };
    case 'SET_INTERESTS':
      return { ...state, interests: action.payload };
    case 'SET_HOBBIES':
      return { ...state, hobbies: action.payload };
    case 'SET_PREFERRED_FORMATS':
      return { ...state, preferred_formats: action.payload };
    case 'SET_LOCATION':
      return { ...state, country: action.payload.country, city: action.payload.city };
    case 'SET_GRADUATION_YEAR':
      return { ...state, graduation_year: action.payload };
    case 'RESET_STORE':
      return { ...initialState };
    default:
      return state;
  }
}

interface OnboardingContextProps {
  state: OnboardingState;
  dispatch: React.Dispatch<OnboardingAction>;
}

const OnboardingContext = createContext<OnboardingContextProps | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(onboardingReducer, initialState);
  return (
    <OnboardingContext.Provider value={{ state, dispatch }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
