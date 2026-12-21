export const ACADEMIC_OPTIONS = {
  'B.Tech': {
    branches: [
      { value: 'CSE', label: 'Computer Science & Engineering (CSE)' },
      { value: 'ECE', label: 'Electronics & Communication Engineering (ECE)' },
      { value: 'EE', label: 'Electrical Engineering (EE)' },
      { value: 'ME', label: 'Mechanical Engineering (ME)' },
      { value: 'CE', label: 'Civil Engineering (CE)' },
      { value: 'CHE', label: 'Chemical Engineering (CHE)' },
      { value: 'PIE', label: 'Production & Industrial Engineering (PIE)' },
      { value: 'BT', label: 'Biotechnology (BT)' },
      { value: 'ECM', label: 'Engineering & Computational Mechanics (ECM)' },
      { value: 'MME', label: 'Materials Engineering (MME)' },
    ],
    semesters: [1, 2, 3, 4, 5, 6, 7, 8],
  },
  MCA: {
    branches: [{ value: 'CA', label: 'Computer Applications (MCA)' }],
    semesters: [1, 2, 3, 4, 5, 6],
  },
  'M.Tech': {
    branches: [
      { value: 'CSE', label: 'Computer Science & Engineering' },
      { value: 'AI_DS', label: 'Artificial Intelligence & Data Science' },
      { value: 'IS', label: 'Information Security' },
      { value: 'SE', label: 'Software Engineering' },
      { value: 'VLSI', label: 'Microelectronics & VLSI Design' },
      { value: 'PE', label: 'Power Electronics & Drives' },
      { value: 'STRUCT', label: 'Structural Engineering' },
    ],
    semesters: [1, 2, 3, 4],
  },
  MBA: {
    branches: [{ value: 'MBA', label: 'Master of Business Administration' }],
    semesters: [1, 2, 3, 4],
  },
  'M.Sc': {
    branches: [
      { value: 'MSC_MATH', label: 'Mathematics & Scientific Computing' },
      { value: 'MSC_PHY', label: 'Physics' },
      { value: 'MSC_CHEM', label: 'Applied Chemistry' },
    ],
    semesters: [1, 2, 3, 4],
  },
};

export const SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
export const CLUB_CATEGORIES = ['TECHNICAL', 'CULTURAL', 'LITERARY', 'SPORTS', 'SOCIAL'];
