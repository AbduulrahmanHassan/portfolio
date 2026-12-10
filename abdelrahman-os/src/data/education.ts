import type { EducationEntry } from './schema';

/**
 * Education titles use only names verified in existing sources.
 * The previous “Interactive Media & Game Development Academy” label came from an
 * older FlowCV export and was removed because it was not a confirmed program name.
 */
export const education: EducationEntry[] = [
  {
    id: 'iti',
    title: '9-Month Diploma',
    organization: 'Information Technology Institute (ITI)',
    period: 'October 2025 – September 2026',
    place: 'Smart Village, Egypt',
    summary: 'Diploma program at ITI focused on game development and immersive experiences.',
    points: ['Built SUBJECT NULL with a team during this period.'],
    projectIds: ['subject-null'],
  },
  {
    id: 'shorouk',
    title: 'Bachelor of Communication and Computer Engineering',
    organization: 'El Shorouk Academy',
    period: '2020 – 2025',
    place: 'Cairo, Egypt',
    summary: 'Bachelor of Communication and Computer Engineering. Grade: Fair.',
  },
];
