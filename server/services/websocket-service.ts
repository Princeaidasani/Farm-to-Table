import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { realTimeDataService } from './real-time-data-service';
import { aiService } from './ai-service';

export interface ClientConnection {
  id: string;
  userId?: string;
  userType?: 'farmer' | 'buyer' | 'admin';
  location?: string;
  interests?: string[];
  connectedAt: Date;
}

export class WebSocketService {
  private io: SocketIOServer;
  private clients: Map<string, ClientConnection> = new Map();
  private isInitialized: boolean = false;

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NODE_ENV === 'production' ? false : "*",
        methods: ["GET", "POST"]
      }
    });
    
    this.initialize();
  }

  private initialize() {
    if (this.isInitialized) return;
    
    this.setupEventHandlers();
    this.setupRealTimeDataStreaming();
    this.isInitialized = true;
    
    console.log('WebSocket service initialized');
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      
      const clientConnection: ClientConnection = {
        id: socket.id,
        connectedAt: new Date(),
      };
      
      this.clients.set(socket.id, clientConnection);

      // Handle client authentication
      socket.on('authenticate', (data: { userId: string; userType: 'farmer' | 'buyer' | 'admin'; location?: string; interests?: string[] }) => {
        const client = this.clients.get(socket.id);
        if (client) {
          client.userId = data.userId;
          client.userType = data.userType;
          client.location = data.location;
          client.interests = data.interests;
          
          // Join location-based room for targeted updates
          if (data.location) {
            socket.join(`location:${data.location}`);
          }
          
          // Join user type room
          socket.join(`userType:${data.userType}`);
          
          // Join interest-based rooms
          if (data.interests) {
            data.interests.forEach(interest => {
              socket.join(`interest:${interest}`);
            });
          }
          
          console.log(`Client authenticated: ${data.userId} (${data.userType})`);
          
          // Send personalized initial data
          this.sendPersonalizedData(socket, client);
        }
      });

      // Handle crop analysis requests
      socket.on('analyzeCrop', async (data: { imageData: string; cropType: string; location: string }) => {
        try {
          const analysis = await aiService.analyzeCropHealth(
            data.imageData,
            data.cropType,
            data.location
          );
          
          socket.emit('cropAnalysisResult', analysis);
        } catch (error) {
          socket.emit('cropAnalysisError', { message: 'Analysis failed', error: (error instanceof Error ? error.message : String(error)) });
        }
      });

      // Handle yield prediction requests
      socket.on('predictYield', async (data: { cropType: string; farmSize: number; location: string }) => {
        try {
          const weatherData = await aiService.getWeatherData(data.location);
          const prediction = await aiService.predictYield(
            data.cropType,
            data.farmSize,
            data.location,
            weatherData
          );
          
          socket.emit('yieldPredictionResult', prediction);
        } catch (error) {
          socket.emit('yieldPredictionError', { message: 'Prediction failed', error: (error instanceof Error ? error.message : String(error)) });
        }
      });

      // Handle market forecast requests
      socket.on('forecastMarket', async (data: { crop: string; location: string; timeframe: string }) => {
        try {
          const forecast = await aiService.forecastMarketDemand(
            data.crop,
            data.location,
            data.timeframe
          );
          
          socket.emit('marketForecastResult', forecast);
        } catch (error) {
          socket.emit('marketForecastError', { message: 'Forecast failed', error: (error instanceof Error ? error.message : String(error)) });
        }
      });

      // Handle real-time data subscription
      socket.on('subscribeToData', (data: { types: string[]; location?: string; crops?: string[] }) => {
        const client = this.clients.get(socket.id);
        if (client) {
          // Join specific data type rooms
          data.types.forEach(type => {
            socket.join(`dataType:${type}`);
          });
          
          // Join location-specific rooms if specified
          if (data.location) {
            socket.join(`dataLocation:${data.location}`);
          }
          
          // Join crop-specific rooms if specified
          if (data.crops) {
            data.crops.forEach(crop => {
              socket.join(`crop:${crop}`);
            });
          }
          
          console.log(`Client ${socket.id} subscribed to: ${data.types.join(', ')}`);
        }
      });

      // Handle client disconnection
      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.clients.delete(socket.id);
      });
    });
  }

  private setupRealTimeDataStreaming() {
    // Listen for real-time data updates
    realTimeDataService.on('dataUpdated', (data) => {
      this.broadcastRealTimeData(data);
    });
    
    // Start the real-time data service
    realTimeDataService.start();
  }

  private async sendPersonalizedData(socket: any, client: ClientConnection) {
    try {
      // Send location-specific weather data
      if (client.location) {
        const weatherData = realTimeDataService.getWeatherData(client.location);
        if (weatherData.length > 0) {
          socket.emit('weatherUpdate', weatherData[0]);
        }
      }

      // Send relevant disease alerts
      if (client.location && client.interests) {
        const diseaseAlerts = realTimeDataService.getDiseaseAlerts(undefined, client.location);
        const relevantAlerts = diseaseAlerts.filter(alert => 
          client.interests!.includes(alert.crop)
        );
        
        if (relevantAlerts.length > 0) {
          socket.emit('diseaseAlerts', relevantAlerts);
        }
      }

      // Send market trends for interested crops
      if (client.interests) {
        const marketTrends = realTimeDataService.getMarketTrends();
        const relevantTrends = marketTrends.filter(trend => 
          client.interests!.includes(trend.crop)
        );
        
        if (relevantTrends.length > 0) {
          socket.emit('marketTrends', relevantTrends);
        }
      }

      // Send agricultural data for interested crops
      if (client.interests && client.location) {
        const agriculturalData = realTimeDataService.getAgriculturalData(undefined, client.location);
        const relevantData = agriculturalData.filter(data => 
          client.interests!.includes(data.crop)
        );
        
        if (relevantData.length > 0) {
          socket.emit('agriculturalData', relevantData);
        }
      }
    } catch (error) {
      console.error('Error sending personalized data:', error);
    }
  }

  private broadcastRealTimeData(data: any) {
    // Broadcast to all connected clients
    this.io.emit('realTimeDataUpdate', {
      timestamp: new Date(),
      data: data
    });

    // Send specific data types to subscribed clients
    if (data.weather) {
      data.weather.forEach((weather: any) => {
        this.io.to(`dataLocation:${weather.location}`).emit('weatherUpdate', weather);
      });
    }

    if (data.diseaseAlerts) {
      data.diseaseAlerts.forEach((alert: any) => {
        this.io.to(`crop:${alert.crop}`).emit('diseaseAlert', alert);
        this.io.to(`dataLocation:${alert.location}`).emit('diseaseAlert', alert);
      });
    }

    if (data.marketTrends) {
      data.marketTrends.forEach((trend: any) => {
        this.io.to(`crop:${trend.crop}`).emit('marketTrend', trend);
      });
    }

    if (data.agricultural) {
      data.agricultural.forEach((agData: any) => {
        this.io.to(`crop:${agData.crop}`).emit('agriculturalData', agData);
        this.io.to(`dataLocation:${agData.location}`).emit('agriculturalData', agData);
      });
    }
  }

  // Send targeted notifications to specific users
  public sendNotification(userId: string, notification: any) {
    const client = Array.from(this.clients.values()).find(c => c.userId === userId);
    if (client) {
      this.io.to(client.id).emit('notification', notification);
    }
  }

  // Send alerts to users in specific locations
  public sendLocationAlert(location: string, alert: any) {
    this.io.to(`location:${location}`).emit('locationAlert', alert);
  }

  // Send crop-specific updates
  public sendCropUpdate(crop: string, update: any) {
    this.io.to(`crop:${crop}`).emit('cropUpdate', update);
  }

  // Get connected clients info
  public getConnectedClients(): ClientConnection[] {
    return Array.from(this.clients.values());
  }

  // Get client count
  public getClientCount(): number {
    return this.clients.size;
  }

  // Broadcast system message
  public broadcastSystemMessage(message: string, type: 'info' | 'warning' | 'error' = 'info') {
    this.io.emit('systemMessage', {
      message,
      type,
      timestamp: new Date()
    });
  }

  // Send maintenance notification
  public sendMaintenanceNotification(message: string, scheduledTime: Date) {
    this.io.emit('maintenanceNotification', {
      message,
      scheduledTime,
      timestamp: new Date()
    });
  }
}
