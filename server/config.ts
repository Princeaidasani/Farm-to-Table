export const config = {
  // AI Service Configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key-here',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini', // supports text + images
  },

  // Weather API Configuration
  weather: {
    apiKey: process.env.WEATHER_API_KEY || 'your-openweathermap-api-key-here',
    baseUrl: 'https://api.openweathermap.org/data/2.5',
  },

  // Market Data API Configuration
  market: {
    apiKey: process.env.MARKET_API_KEY || 'your-agricultural-market-api-key-here',
  },

  // Server Configuration
  server: {
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },

  // Real-time Data Service Configuration
  realtime: {
    dataUpdateInterval: parseInt(process.env.DATA_UPDATE_INTERVAL || '300000', 10), // 5 minutes
    weatherUpdateInterval: parseInt(process.env.WEATHER_UPDATE_INTERVAL || '900000', 10), // 15 minutes
    marketUpdateInterval: parseInt(process.env.MARKET_UPDATE_INTERVAL || '600000', 10), // 10 minutes
  },

  // WebSocket Configuration
  websocket: {
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },

  // Agricultural Data Sources
  dataSources: {
    // National Agricultural Market (eNAM) - India
    enam: {
      baseUrl: 'https://enam.gov.in',
      enabled: false, // Set to true when API access is available
    },
    
    // Agricultural Produce Market Committee (APMC)
    apmc: {
      baseUrl: 'https://apmc.gov.in',
      enabled: false,
    },
    
    // OpenWeatherMap for weather data
    openweather: {
      baseUrl: 'https://api.openweathermap.org/data/2.5',
      enabled: true,
    },
    
    // OpenAI for AI services
    openai: {
      enabled: true,
    },
  },
};

export default config;
