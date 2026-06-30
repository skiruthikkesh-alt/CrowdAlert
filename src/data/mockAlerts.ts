import type { CrowdLevel, AlertSeverity } from './types';

export type AlertItem = {
  id: string;
  title: string;
  message: string;
  location: string;
  time: string;
  severity: AlertSeverity;
  icon: string;
  read: boolean;
};

export type CrowdZone = {
  id: string;
  name: string;
  level: CrowdLevel;
  density: number;
  x: number;
  y: number;
  radius: number;
};

export const MOCK_ALERTS: AlertItem[] = [
  {
    id: '1',
    title: 'High Crowd Density Detected',
    message: 'Crowd level has reached 85% near Gate 3. Please use alternative exits.',
    location: 'Stadium Gate 3',
    time: '2 min ago',
    severity: 'critical',
    icon: 'alert-octagon',
    read: false,
  },
  {
    id: '2',
    title: 'Medical Emergency Resolved',
    message: 'The medical situation at Zone B has been resolved. Area is now clear.',
    location: 'Zone B – Food Court',
    time: '8 min ago',
    severity: 'warning',
    icon: 'medical-bag',
    read: false,
  },
  {
    id: '3',
    title: 'Crowd Level Normalizing',
    message: 'West entrance crowd level has dropped from HIGH to MODERATE.',
    location: 'West Entrance',
    time: '15 min ago',
    severity: 'info',
    icon: 'account-group',
    read: true,
  },
  {
    id: '4',
    title: 'Security Alert',
    message: 'Increased security presence at Parking Zone C. Follow instructions.',
    location: 'Parking Zone C',
    time: '22 min ago',
    severity: 'warning',
    icon: 'shield-alert',
    read: true,
  },
  {
    id: '5',
    title: 'Safe Zone Opened',
    message: 'Emergency safe zone activated at North Plaza. Capacity: 500 people.',
    location: 'North Plaza',
    time: '35 min ago',
    severity: 'safe',
    icon: 'shield-check',
    read: true,
  },
  {
    id: '6',
    title: 'Lost Child Reported',
    message: 'A child has been reported missing near Gate 1. Security is informed.',
    location: 'Gate 1',
    time: '42 min ago',
    severity: 'warning',
    icon: 'account-child',
    read: true,
  },
];

export const MOCK_CROWD_ZONES: CrowdZone[] = [
  { id: '1', name: 'Gate 1', level: 'low', density: 30, x: 0.2, y: 0.2, radius: 40 },
  { id: '2', name: 'Gate 2', level: 'high', density: 85, x: 0.75, y: 0.2, radius: 50 },
  { id: '3', name: 'Main Stage', level: 'critical', density: 95, x: 0.5, y: 0.5, radius: 60 },
  { id: '4', name: 'Food Court', level: 'moderate', density: 55, x: 0.2, y: 0.7, radius: 45 },
  { id: '5', name: 'Parking C', level: 'low', density: 20, x: 0.78, y: 0.72, radius: 40 },
  { id: '6', name: 'Gate 3', level: 'high', density: 80, x: 0.5, y: 0.85, radius: 45 },
];
