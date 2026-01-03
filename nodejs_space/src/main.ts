import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Request, Response, NextFunction } from 'express';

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

  // Root route redirect to admin panel - using getHttpAdapter for early middleware
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/', (req: Request, res: Response) => {
    res.redirect(302, '/admin/login.html');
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

  // CRITICAL: Redirect asset requests to /app/ prefix
  // This fixes React Native web assets being requested at /assets/* instead of /app/assets/*
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Redirect root-level asset requests to /app/
    if (req.path.startsWith('/assets/') || req.path.startsWith('/_expo/')) {
      const newPath = '/app' + req.path;
      logger.log(`Redirecting asset: ${req.path} → ${newPath}`);
      return res.redirect(301, newPath);
    }
    next();
  });
  logger.log('✅ Asset path redirect middleware configured');

  // CRITICAL: Prevent browser caching of frontend JS bundles
  // This fixes the issue where browsers cache old JavaScript with old API URLs
  app.use('/app', (req: Request, res: Response, next: NextFunction) => {
    // Aggressive cache prevention for all frontend assets
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });
  logger.log('✅ Cache-busting headers configured for /app frontend');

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
