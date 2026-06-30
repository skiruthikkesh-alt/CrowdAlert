export type ReportCategory =
  | 'overcrowding'
  | 'medical'
  | 'lost_person'
  | 'security'
  | 'fire';

export type ReportStatus = 'pending' | 'in_review' | 'resolved';

export type ReportItem = {
  id: string;
  category: ReportCategory;
  description: string;
  location: string;
  time: string;
  status: ReportStatus;
  icon: string;
};

export const REPORT_CATEGORIES = [
  { id: 'overcrowding', label: 'Overcrowding', icon: 'account-multiple-plus', color: '#F57C00' },
  { id: 'medical', label: 'Medical Emergency', icon: 'medical-bag', color: '#D32F2F' },
  { id: 'lost_person', label: 'Lost Person', icon: 'account-search', color: '#1565C0' },
  { id: 'security', label: 'Security Issue', icon: 'shield-alert', color: '#7B1FA2' },
  { id: 'fire', label: 'Fire Risk', icon: 'fire', color: '#E65100' },
];

export const MOCK_REPORTS: ReportItem[] = [
  {
    id: 'r1',
    category: 'overcrowding',
    description: 'Gate 2 is extremely crowded. People are pushing.',
    location: 'Gate 2',
    time: '5 min ago',
    status: 'in_review',
    icon: 'account-multiple-plus',
  },
  {
    id: 'r2',
    category: 'medical',
    description: 'Someone collapsed near food stall 14.',
    location: 'Food Court – Stall 14',
    time: '18 min ago',
    status: 'resolved',
    icon: 'medical-bag',
  },
  {
    id: 'r3',
    category: 'lost_person',
    description: 'Lost a child, 7 years old, wearing red shirt.',
    location: 'Main Entrance',
    time: '30 min ago',
    status: 'in_review',
    icon: 'account-search',
  },
];
