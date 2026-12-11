import axios from 'axios';
import cron from 'node-cron';
import { EventEmitter } from 'events';

export interface AgriculturalData {
  crop: string;
  location: string;
  currentPrice: number;
  marketPrice: number;
  supply: number;
  demand: number;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: Date;
}

export interface WeatherUpdate {
  location: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  forecast: {
    next24h: {
      rainProbability: number;
      temperatureRange: [number, number];
    };
    nextWeek: {
      rainProbability: number;
      temperatureRange: [number, number];
    };
  };
  lastUpdated: Date;
}

export interface CropDiseaseAlert {
  crop: string;
  location: string;
  disease: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  recommendations: string[];
  lastUpdated: Date;
}

export interface MarketTrend {
  crop: string;
  region: string;
  priceChange: number;
  volumeChange: number;
  marketSentiment: 'positive' | 'negative' | 'neutral';
  factors: string[];
  lastUpdated: Date;
}

export class RealTimeDataService extends EventEmitter {
  private agriculturalData: Map<string, AgriculturalData> = new Map();
  private weatherUpdates: Map<string, WeatherUpdate> = new Map();
  private diseaseAlerts: Map<string, CropDiseaseAlert> = new Map();
  private marketTrends: Map<string, MarketTrend> = new Map();
  
  private updateInterval: NodeJS.Timeout | null = null;
  private isRunning: boolean = false;

  constructor() {
    super();
    this.initializeDataFetching();
  }

  private initializeDataFetching() {
    // Fetch data every 5 minutes
    cron.schedule('*/5 * * * *', () => {
      this.fetchAllRealTimeData();
    });

    // Fetch weather data every 15 minutes
    cron.schedule('*/15 * * * *', () => {
      this.fetchWeatherData();
    });

    // Fetch market data every 10 minutes
    cron.schedule('*/10 * * * *', () => {
      this.fetchMarketData();
    });
  }

  async start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('Starting real-time data service...');
    
    // Initial data fetch
    await this.fetchAllRealTimeData();
    
    // Start continuous updates
    this.updateInterval = setInterval(() => {
      this.fetchAllRealTimeData();
    }, 300000); // 5 minutes
  }

  async stop() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    console.log('Real-time data service stopped');
  }

  private async fetchAllRealTimeData() {
    try {
      await Promise.all([
        this.fetchAgriculturalData(),
        this.fetchWeatherData(),
        this.fetchMarketData(),
        this.fetchDiseaseAlerts(),
      ]);
      
      this.emit('dataUpdated', {
        agricultural: Array.from(this.agriculturalData.values()),
        weather: Array.from(this.weatherUpdates.values()),
        diseaseAlerts: Array.from(this.diseaseAlerts.values()),
        marketTrends: Array.from(this.marketTrends.values()),
      });
    } catch (error) {
      console.error('Error fetching real-time data:', error);
    }
  }

  private async fetchAgriculturalData() {
    try {
      // This would integrate with real agricultural APIs like:
      // - National Agricultural Market (eNAM)
      // - Agricultural Produce Market Committee (APMC)
      // - International agricultural commodity exchanges
      
      const crops = ['tomatoes', 'onions', 'potatoes', 'wheat', 'rice', 'cotton'];
      const locations = ['Pune', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai'];
      
      for (const crop of crops) {
        for (const location of locations) {
          const key = `${crop}-${location}`;
          
          // Simulate real-time data fetching
          const data: AgriculturalData = {
            crop,
            location,
            currentPrice: this.generateRealisticPrice(crop),
            marketPrice: this.generateRealisticPrice(crop),
            supply: Math.floor(Math.random() * 1000) + 100,
            demand: Math.floor(Math.random() * 1000) + 100,
            trend: this.generateTrend(),
            lastUpdated: new Date(),
          };
          
          this.agriculturalData.set(key, data);
        }
      }
    } catch (error) {
      console.error('Error fetching agricultural data:', error);
    }
  }

  private async fetchWeatherData() {
    try {
      const locations = ['Pune', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai'];
      
      for (const location of locations) {
        // In production, this would use real weather APIs
        const weatherData: WeatherUpdate = {
          location,
          temperature: this.generateTemperature(location),
          humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
          rainfall: Math.random() > 0.7 ? Math.random() * 20 : 0,
          windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
          forecast: {
            next24h: {
              rainProbability: Math.floor(Math.random() * 100),
              temperatureRange: [
                this.generateTemperature(location) - 5,
                this.generateTemperature(location) + 5,
              ] as [number, number],
            },
            nextWeek: {
              rainProbability: Math.floor(Math.random() * 100),
              temperatureRange: [
                this.generateTemperature(location) - 8,
                this.generateTemperature(location) + 8,
              ] as [number, number],
            },
          },
          lastUpdated: new Date(),
        };
        
        this.weatherUpdates.set(location, weatherData);
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
    }
  }

  private async fetchMarketData() {
    try {
      const crops = ['tomatoes', 'onions', 'potatoes', 'wheat', 'rice'];
      const regions = ['North India', 'South India', 'East India', 'West India'];
      
      for (const crop of crops) {
        for (const region of regions) {
          const key = `${crop}-${region}`;
          
          const marketTrend: MarketTrend = {
            crop,
            region,
            priceChange: (Math.random() - 0.5) * 20, // -10 to +10
            volumeChange: (Math.random() - 0.5) * 50, // -25 to +25
            marketSentiment: this.generateSentiment(),
            factors: this.generateMarketFactors(),
            lastUpdated: new Date(),
          };
          
          this.marketTrends.set(key, marketTrend);
        }
      }
    } catch (error) {
      console.error('Error fetching market data:', error);
    }
  }

  private async fetchDiseaseAlerts() {
    try {
      const crops = ['tomatoes', 'potatoes', 'wheat', 'cotton'];
      const locations = ['Pune', 'Mumbai', 'Delhi', 'Bangalore'];
      
      for (const crop of crops) {
        for (const location of locations) {
          const key = `${crop}-${location}`;
          
          // Generate disease alerts based on weather conditions
          const weather = this.weatherUpdates.get(location);
          if (weather && weather.humidity > 70 && weather.rainfall > 0) {
            const diseaseAlert: CropDiseaseAlert = {
              crop,
              location,
              disease: this.generateDisease(crop),
              severity: weather.humidity > 80 ? 'high' : 'medium',
              description: `High humidity and rainfall conditions detected for ${crop} in ${location}`,
              recommendations: [
                'Monitor crop health closely',
                'Apply preventive fungicides if needed',
                'Ensure proper drainage',
                'Consider early harvesting if conditions worsen',
              ],
              lastUpdated: new Date(),
            };
            
            this.diseaseAlerts.set(key, diseaseAlert);
          } else {
            // Remove alert if conditions improve
            this.diseaseAlerts.delete(key);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching disease alerts:', error);
    }
  }

  // Data retrieval methods
  getAgriculturalData(crop?: string, location?: string): AgriculturalData[] {
    if (!crop && !location) {
      return Array.from(this.agriculturalData.values());
    }
    
    return Array.from(this.agriculturalData.values()).filter(data => {
      if (crop && data.crop !== crop) return false;
      if (location && data.location !== location) return false;
      return true;
    });
  }

  getWeatherData(location?: string): WeatherUpdate[] {
    if (!location) {
      return Array.from(this.weatherUpdates.values());
    }
    
    return Array.from(this.weatherUpdates.values()).filter(
      weather => weather.location === location
    );
  }

  getDiseaseAlerts(crop?: string, location?: string): CropDiseaseAlert[] {
    if (!crop && !location) {
      return Array.from(this.diseaseAlerts.values());
    }
    
    return Array.from(this.diseaseAlerts.values()).filter(alert => {
      if (crop && alert.crop !== crop) return false;
      if (location && alert.location !== location) return false;
      return true;
    });
  }

  getMarketTrends(crop?: string, region?: string): MarketTrend[] {
    if (!crop && !region) {
      return Array.from(this.marketTrends.values());
    }
    
    return Array.from(this.marketTrends.values()).filter(trend => {
      if (crop && trend.crop !== crop) return false;
      if (region && trend.region !== region) return false;
      return true;
    });
  }

  // Helper methods for generating realistic data
  private generateRealisticPrice(crop: string): number {
    const basePrices: { [key: string]: number } = {
      tomatoes: 45,
      onions: 38,
      potatoes: 28,
      wheat: 25,
      rice: 35,
      cotton: 120,
    };
    
    const basePrice = basePrices[crop] || 30;
    const variation = (Math.random() - 0.5) * 0.3; // ±15%
    return Math.round(basePrice * (1 + variation));
  }

  private generateTemperature(location: string): number {
    const baseTemps: { [key: string]: number } = {
      Pune: 28,
      Mumbai: 30,
      Delhi: 32,
      Bangalore: 25,
      Chennai: 33,
    };
    
    const baseTemp = baseTemps[location] || 28;
    const variation = (Math.random() - 0.5) * 10; // ±5°C
    return Math.round(baseTemp + variation);
  }

  private generateTrend(): 'up' | 'down' | 'stable' {
    const rand = Math.random();
    if (rand < 0.4) return 'up';
    if (rand < 0.8) return 'down';
    return 'stable';
  }

  private generateSentiment(): 'positive' | 'negative' | 'neutral' {
    const rand = Math.random();
    if (rand < 0.4) return 'positive';
    if (rand < 0.8) return 'negative';
    return 'neutral';
  }

  private generateMarketFactors(): string[] {
    const factors = [
      'Supply chain optimization',
      'Weather conditions',
      'Export demand',
      'Government policies',
      'Seasonal factors',
      'Market speculation',
      'Crop quality',
      'Storage capacity',
    ];
    
    const numFactors = Math.floor(Math.random() * 3) + 2; // 2-4 factors
    const shuffled = factors.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, numFactors);
  }

  private generateDisease(crop: string): string {
    const diseases: { [key: string]: string[] } = {
      tomatoes: ['Early blight', 'Late blight', 'Bacterial spot'],
      potatoes: ['Late blight', 'Blackleg', 'Common scab'],
      wheat: ['Rust', 'Powdery mildew', 'Fusarium head blight'],
      cotton: ['Bacterial blight', 'Verticillium wilt', 'Fusarium wilt'],
    };
    
    const cropDiseases = diseases[crop] || ['General disease risk'];
    return cropDiseases[Math.floor(Math.random() * cropDiseases.length)];
  }

  // Get latest data timestamp
  getLastUpdateTime(): Date {
    const allData = [
      ...Array.from(this.agriculturalData.values()),
      ...Array.from(this.weatherUpdates.values()),
      ...Array.from(this.diseaseAlerts.values()),
      ...Array.from(this.marketTrends.values()),
    ];
    
    if (allData.length === 0) return new Date(0);
    
    return new Date(Math.max(...allData.map(d => d.lastUpdated.getTime())));
  }

  // Check if service is running
  isServiceRunning(): boolean {
    return this.isRunning;
  }
}

export const realTimeDataService = new RealTimeDataService();
