import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Request, Response, NextFunction } from 'express';
import * as express from 'express';
import { join } from 'path';
import { existsSync } from 'fs';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for mobile app and preview domains
  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      // Allow all origins (including preview domains)
      callback(null, true);
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 86400, // 24 hours
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });
  
  logger.log('✅ CORS enabled for all origins (including preview domains)');

  // Root route - return API info (don't redirect to admin, it breaks mobile app access)
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/', (req: Request, res: Response) => {
    res.json({
      name: 'RepSetGo API',
      version: '1.0.0',
      status: 'running',
      documentation: '/api-docs',
      admin: '/admin/login',
    });
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger documentation setup
  const swaggerPath = 'api-docs';
  const config = new DocumentBuilder()
    .setTitle('RepSetGo Fitness API')
    .setDescription('Complete fitness tracking API for RepSetGo mobile application')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Prevent CDN/browser caching of Swagger docs
  app.use(`/${swaggerPath}`, (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  // CRITICAL: Serve React Native web assets at root level AND /app/ level
  // This fixes icon font loading issues where CSS requests /assets/* instead of /app/assets/*
  logger.log('🔍 Attempting to configure static asset middleware...');
  
  // Try to find the public directory (assets copied during deployment)
  const possiblePaths = [
    join('/run/root/app/.build/standalone/app/public'), // Production path
    join(process.cwd(), 'public'), // Development path
    join(process.cwd(), 'dist', 'app-panel', 'public'), // Fallback
    join(process.cwd(), 'src', 'app-panel', 'public'), // Fallback
  ];
  
  logger.log(`🔍 Searching for public directory in: ${possiblePaths.join(', ')}`);
  
  let publicPath: string | null = null;
  for (const path of possiblePaths) {
    logger.log(`🔍 Checking: ${path}`);
    if (existsSync(path)) {
      publicPath = path;
      logger.log(`✅ Found public directory at: ${path}`);
      break;
    }
  }
  
  if (publicPath) {
    try {
      // Serve assets at root level for font/icon requests
      app.use('/assets', express.static(join(publicPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
      }));
      app.use('/_expo', express.static(join(publicPath, '_expo'), {
        maxAge: '1y',
        immutable: true,
      }));
      logger.log('✅ Static asset middleware configured at root level (/assets, /_expo)');
    } catch (error) {
      logger.error(`❌ Error configuring static middleware: ${error.message}`);
    }
  } else {
    logger.warn('⚠️ Could not find public directory for static assets');
    logger.warn(`⚠️ Tried paths: ${possiblePaths.join(', ')}`);
  }

  // CRITICAL: Serve uploaded videos from /uploads directory
  const uploadsPaths = [
    join('/run/root/app/.build/standalone/uploads'), // Production path 1
    join('/run/root/app/.build/standalone/app/uploads'), // Production path 2
    join(__dirname, '..', '..', 'uploads'), // Relative to dist/src
    join(process.cwd(), 'uploads'), // Development path
    join(process.cwd(), 'dist', 'uploads'), // Fallback
  ];
  
  logger.log('🔍 Searching for uploads directory...');
  logger.log(`🔍 __dirname: ${__dirname}`);
  logger.log(`🔍 process.cwd(): ${process.cwd()}`);
  
  let uploadsPath: string | null = null;
  for (const path of uploadsPaths) {
    logger.log(`🔍 Checking uploads: ${path}`);
    if (existsSync(path)) {
      const files = require('fs').readdirSync(path).filter((f: string) => f.endsWith('.mp4'));
      uploadsPath = path;
      logger.log(`✅ Found uploads directory at: ${path} (${files.length} MP4 files)`);
      break;
    }
  }
  
  if (uploadsPath) {
    try {
      app.use('/uploads', express.static(uploadsPath, {
        maxAge: '1d',
        setHeaders: (res, path) => {
          if (path.endsWith('.mp4') || path.endsWith('.webm') || path.endsWith('.mov')) {
            res.setHeader('Content-Type', 'video/mp4');
            res.setHeader('Accept-Ranges', 'bytes');
          }
        },
      }));
      logger.log('✅ Video uploads middleware configured at /uploads');
    } catch (error) {
      logger.error(`❌ Error configuring uploads middleware: ${error.message}`);
    }
  } else {
    logger.warn('⚠️ Could not find uploads directory for videos');
    logger.warn(`⚠️ Tried paths: ${uploadsPaths.join(', ')}`);
  }

  // CRITICAL: Serve React Native web app at /app
  const reactNativePaths = [
    join('/run/root/app/.build/standalone/app/public'), // Production path
    join(process.cwd(), 'public'), // Development path
    join(__dirname, '..', '..', 'public'), // Relative to dist/src
  ];
  
  logger.log('🔍 Searching for React Native web build...');
  let reactNativePath: string | null = null;
  for (const path of reactNativePaths) {
    logger.log(`🔍 Checking React Native: ${path}`);
    if (existsSync(path) && existsSync(join(path, 'index.html'))) {
      reactNativePath = path;
      logger.log(`✅ Found React Native web build at: ${path}`);
      break;
    }
  }
  
  if (reactNativePath) {
    try {
      // Serve static assets with cache busting for JS/CSS
      const staticOptions = {
        maxAge: 0,
        setHeaders: (res: Response, path: string) => {
          // Aggressive cache prevention for HTML/JS/CSS
          if (path.endsWith('.html') || path.endsWith('.js') || path.endsWith('.css')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
            res.setHeader('Surrogate-Control', 'no-store');
          }
        },
      };
      
      // Get the underlying Express instance
      const expressApp = httpAdapter.getInstance();
      
      // Serve static files
      expressApp.use('/app', express.static(reactNativePath, staticOptions));
      
      // SPA fallback - serve index.html for all /app routes that don't match a static file
      const indexPath = join(reactNativePath, 'index.html');
      expressApp.get('/app', (req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store');
        res.sendFile(indexPath);
      });
      
      // Catch all other /app/* routes for client-side routing
      expressApp.get('/app/*', (req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store');
        res.sendFile(indexPath);
      });
      
      logger.log('✅ React Native web app configured at /app with SPA fallback');
    } catch (error) {
      logger.error(`❌ Error configuring React Native web app: ${error.message}`);
    }
  } else {
    logger.warn('⚠️ Could not find React Native web build');
    logger.warn(`⚠️ Tried paths: ${reactNativePaths.join(', ')}`);
  }

  SwaggerModule.setup(swaggerPath, app, document, {
    customSiteTitle: 'RepSetGo API Documentation',
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info { margin: 30px 0; }
      .swagger-ui .info .title { 
        font-size: 36px; 
        color: #001F54;
        font-weight: bold;
      }
      .swagger-ui .info .description { 
        font-size: 16px; 
        color: #333;
      }
      .swagger-ui .opblock-tag { 
        border-bottom: 2px solid #E31837;
        color: #001F54;
        font-size: 24px;
        font-weight: bold;
      }
      .swagger-ui .opblock.opblock-post { 
        border-color: #E31837;
        background: rgba(227, 24, 55, 0.05);
      }
      .swagger-ui .opblock.opblock-post .opblock-summary-method { 
        background: #E31837;
      }
      .swagger-ui .opblock.opblock-get { 
        border-color: #001F54;
        background: rgba(0, 31, 84, 0.05);
      }
      .swagger-ui .opblock.opblock-get .opblock-summary-method { 
        background: #001F54;
      }
      .swagger-ui .btn.execute { 
        background-color: #E31837;
        border-color: #E31837;
      }
      .swagger-ui .btn.execute:hover { 
        background-color: #c01530;
      }
      body { 
        background-color: #f8f9fa;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
    `,
    customfavIcon: 'https://img.icons8.com/ios-filled/50/000000/dumbbell.png',
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`🚀 RepSetGo API is running on http://localhost:${port}`);
  logger.log(`📚 API Documentation available at http://localhost:${port}/${swaggerPath}`);
  logger.log(`👤 Admin Panel available at http://localhost:${port}/admin/login`);
}

bootstrap();
