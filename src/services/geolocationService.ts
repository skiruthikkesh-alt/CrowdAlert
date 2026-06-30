export type Location = {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  heading?: number;
  speed?: number;
};

class GeolocationService {
  private watchInterval: any = null;

  async requestPermission(): Promise<boolean> {
    // Simulated permission grant
    return true;
  }

  getCurrentLocation(): Promise<Location> {
    return Promise.resolve({
      latitude: 34.0522,
      longitude: -118.2437,
      accuracy: 5,
      altitude: 10,
      heading: 0,
      speed: 0,
    });
  }

  watchLocation(callback: (location: Location) => void): void {
    if (this.watchInterval) {
      this.clearWatch();
    }

    // Simulate minor GPS drift for mock realism
    this.watchInterval = setInterval(() => {
      const driftLat = (Math.random() - 0.5) * 0.0001;
      const driftLng = (Math.random() - 0.5) * 0.0001;
      callback({
        latitude: 34.0522 + driftLat,
        longitude: -118.2437 + driftLng,
        accuracy: 4,
        altitude: 10,
        heading: 0,
        speed: 0.1,
      });
    }, 3000);
  }

  clearWatch(): void {
    if (this.watchInterval) {
      clearInterval(this.watchInterval);
      this.watchInterval = null;
    }
  }

  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371;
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
}

export default new GeolocationService();
