import { Colors } from '../theme';
import type { CrowdLevel, AlertSeverity } from '../data/types';

export const getCrowdLevelColor = (level: CrowdLevel): string => {
  switch (level) {
    case 'low':
      return Colors.safeLight;
    case 'moderate':
      return Colors.warningLight;
    case 'high':
      return Colors.dangerLight;
    case 'critical':
      return Colors.danger;
    default:
      return Colors.textMuted;
  }
};

export const getCrowdLevelBg = (level: CrowdLevel): string => {
  switch (level) {
    case 'low':
      return Colors.safeBg;
    case 'moderate':
      return Colors.warningBg;
    case 'high':
    case 'critical':
      return Colors.dangerBg;
    default:
      return 'transparent';
  }
};

export const getCrowdLevelLabel = (level: CrowdLevel): string => {
  return level.toUpperCase();
};

export const getSeverityColor = (severity: AlertSeverity): string => {
  switch (severity) {
    case 'critical':
      return Colors.dangerLight;
    case 'warning':
      return Colors.warningLight;
    case 'safe':
      return Colors.safeLight;
    case 'info':
    default:
      return Colors.primaryLight;
  }
};

export const getSeverityBg = (severity: AlertSeverity): string => {
  switch (severity) {
    case 'critical':
      return Colors.dangerBg;
    case 'warning':
      return Colors.warningBg;
    case 'safe':
      return Colors.safeBg;
    case 'info':
    default:
      return 'rgba(21,101,192,0.15)';
  }
};

export const formatDensityBar = (density: number): string => {
  const filled = Math.round(density / 10);
  return '█'.repeat(filled) + '░'.repeat(10 - filled);
};
