import AsyncStorage from '@react-native-async-storage/async-storage';

export type Incident = {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: 'crime' | 'accident' | 'hazard' | 'emergency' | 'other';
  latitude: number;
  longitude: number;
  address: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  imageUrl?: string;
  createdAt: number;
  updatedAt: number;
  status: 'active' | 'resolved' | 'archived';
  upvotes: number;
  downvotes: number;
};

export type UserData = {
  id: string;
  email: string;
  name: string;
  phone: string;
  avatar: string;
  reportCount: number;
  verifiedReportCount: number;
  safetyScore: number;
  latitude?: number;
  longitude?: number;
  createdAt: number;
  password?: string;
};

const INCIDENTS_KEY = '@urbanex_incidents';
const USER_KEY = '@urbanex_user';

class StorageService {
  // ── Incidents ──
  async getAllIncidents(): Promise<Incident[]> {
    try {
      const data = await AsyncStorage.getItem(INCIDENTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading incidents:', e);
      return [];
    }
  }

  async getIncidentById(id: string): Promise<Incident | null> {
    try {
      const incidents = await this.getAllIncidents();
      return incidents.find(i => i.id === id) || null;
    } catch (e) {
      console.error('Error fetching incident:', e);
      return null;
    }
  }

  async getIncidentsByCategory(category: Incident['category']): Promise<Incident[]> {
    try {
      const incidents = await this.getAllIncidents();
      return incidents.filter(i => i.category === category && i.status === 'active');
    } catch (e) {
      console.error('Error filtering incidents:', e);
      return [];
    }
  }

  async getIncidentsNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 5
  ): Promise<Incident[]> {
    try {
      const incidents = await this.getAllIncidents();
      return incidents.filter(i => {
        const distance = this.calculateDistance(latitude, longitude, i.latitude, i.longitude);
        return distance <= radiusKm && i.status === 'active';
      });
    } catch (e) {
      console.error('Error getting nearby incidents:', e);
      return [];
    }
  }

  async createIncident(incident: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'upvotes' | 'downvotes'>): Promise<Incident> {
    try {
      const incidents = await this.getAllIncidents();
      const newIncident: Incident = {
        ...incident,
        id: `incident_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        upvotes: 0,
        downvotes: 0,
      };
      incidents.push(newIncident);
      await AsyncStorage.setItem(INCIDENTS_KEY, JSON.stringify(incidents));
      return newIncident;
    } catch (e) {
      console.error('Error creating incident:', e);
      throw e;
    }
  }

  async updateIncident(id: string, updates: Partial<Incident>): Promise<Incident | null> {
    try {
      const incidents = await this.getAllIncidents();
      const index = incidents.findIndex(i => i.id === id);
      if (index === -1) return null;
      incidents[index] = { ...incidents[index], ...updates, updatedAt: Date.now() };
      await AsyncStorage.setItem(INCIDENTS_KEY, JSON.stringify(incidents));
      return incidents[index];
    } catch (e) {
      console.error('Error updating incident:', e);
      throw e;
    }
  }

  async deleteIncident(id: string): Promise<boolean> {
    try {
      const incidents = await this.getAllIncidents();
      const filtered = incidents.filter(i => i.id !== id);
      await AsyncStorage.setItem(INCIDENTS_KEY, JSON.stringify(filtered));
      return true;
    } catch (e) {
      console.error('Error deleting incident:', e);
      return false;
    }
  }

  async upvoteIncident(id: string): Promise<void> {
    try {
      const incident = await this.getIncidentById(id);
      if (incident) {
        await this.updateIncident(id, { upvotes: incident.upvotes + 1 });
      }
    } catch (e) {
      console.error('Error upvoting incident:', e);
    }
  }

  // ── User ──
  async getUserData(): Promise<UserData | null> {
    try {
      const data = await AsyncStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error reading user data:', e);
      return null;
    }
  }

  async setUserData(user: UserData): Promise<void> {
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Error saving user data:', e);
      throw e;
    }
  }

  async updateUserLocation(latitude: number, longitude: number): Promise<void> {
    try {
      const user = await this.getUserData();
      if (user) {
        await this.setUserData({ ...user, latitude, longitude });
      }
    } catch (e) {
      console.error('Error updating user location:', e);
    }
  }

  async incrementUserReportCount(): Promise<void> {
    try {
      const user = await this.getUserData();
      if (user) {
        await this.setUserData({ ...user, reportCount: user.reportCount + 1 });
      }
    } catch (e) {
      console.error('Error updating report count:', e);
    }
  }

  async calculateSafetyScore(latitude: number, longitude: number): Promise<number> {
    try {
      const nearbyIncidents = await this.getIncidentsNearby(latitude, longitude, 2);
      const criticalCount = nearbyIncidents.filter(i => i.severity === 'critical').length;
      const highCount = nearbyIncidents.filter(i => i.severity === 'high').length;
      const mediumCount = nearbyIncidents.filter(i => i.severity === 'medium').length;

      let score = 100;
      score -= criticalCount * 20;
      score -= highCount * 10;
      score -= mediumCount * 5;

      return Math.max(0, Math.min(100, score));
    } catch (e) {
      console.error('Error calculating safety score:', e);
      return 100;
    }
  }

  // ── Utilities ──
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(INCIDENTS_KEY);
      await AsyncStorage.removeItem(USER_KEY);
    } catch (e) {
      console.error('Error clearing data:', e);
    }
  }
}

export default new StorageService();
