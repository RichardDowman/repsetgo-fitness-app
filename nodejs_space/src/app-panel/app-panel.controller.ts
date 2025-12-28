import { Controller, Get, Res, Req } from '@nestjs/common';
import type { Request, Response } from 'express';
import { join } from 'path';
import { readFileSync, existsSync, statSync } from 'fs';

@Controller('app')
export class AppPanelController {
  private getFilePath(filename: string): string {
    // Try multiple possible paths for different environments
    const paths = [
      // Production environment paths (same structure as admin-panel)
      join('/run/root/app/.build/standalone/app/app-panel/public', filename),
      join('/run/root/app/.build/standalone', 'app-panel', 'public', filename),
      join('/run/root/app/dist/app-panel/public', filename),
      join('/run/root/app/app-panel/public', filename),
      // Local development paths
      join(process.cwd(), 'dist', 'app-panel', 'public', filename),
      join(process.cwd(), 'src', 'app-panel', 'public', filename),
      join(__dirname, '..', '..', 'app-panel', 'public', filename),
      join(__dirname, 'public', filename),
    ];
    
    for (const path of paths) {
      if (existsSync(path)) {
        return path;
      }
    }
    
    console.error(`File not found: ${filename}. Tried paths:`, paths);
    throw new Error(`File not found: ${filename}`);
  }

  private getContentType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const contentTypes: Record<string, string> = {
      'html': 'text/html',
      'js': 'application/javascript',
      'css': 'text/css',
      'json': 'application/json',
      'png': 'image/png',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif': 'image/gif',
      'svg': 'image/svg+xml',
      'ico': 'image/x-icon',
      'ttf': 'font/ttf',
      'woff': 'font/woff',
      'woff2': 'font/woff2',
    };
    return contentTypes[ext || ''] || 'application/octet-stream';
  }

  @Get('')
  async getRoot(@Res({ passthrough: false }) res: Response) {
    this.serveIndexHtml(res);
  }

  @Get('_expo/*')
  async getExpoAsset(@Req() req: Request, @Res({ passthrough: false }) res: Response) {
    try {
      // Remove /app/ prefix and serve the file
      const requestedPath = req.path.replace('/app/', '');
      const filePath = this.getFilePath(requestedPath);
      
      const content = readFileSync(filePath);
      const contentType = this.getContentType(requestedPath);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(content);
    } catch (error) {
      console.error('Error serving expo asset:', error);
      res.status(404).send('Asset not found');
    }
  }

  @Get('assets/*')
  async getAsset(@Req() req: Request, @Res({ passthrough: false }) res: Response) {
    try {
      const requestedPath = req.path.replace('/app/', '');
      const filePath = this.getFilePath(requestedPath);
      
      const content = readFileSync(filePath);
      const contentType = this.getContentType(requestedPath);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(content);
    } catch (error) {
      console.error('Error serving asset:', error);
      res.status(404).send('Asset not found');
    }
  }

  @Get('favicon.ico')
  async getFavicon(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('favicon.ico');
      const content = readFileSync(filePath);
      res.setHeader('Content-Type', 'image/x-icon');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(content);
    } catch (error) {
      console.error('Error serving favicon:', error);
      res.status(404).send('Favicon not found');
    }
  }

  @Get('*')
  async getFile(@Req() req: Request, @Res({ passthrough: false }) res: Response) {
    try {
      const requestedPath = req.path.replace('/app/', '');
      
      // If requesting a directory or root, serve index.html
      if (!requestedPath || requestedPath.endsWith('/')) {
        this.serveIndexHtml(res);
        return;
      }

      const filePath = this.getFilePath(requestedPath);
      
      // Check if it's a file
      const stats = statSync(filePath);
      if (stats.isFile()) {
        const content = readFileSync(filePath);
        const contentType = this.getContentType(requestedPath);
        res.setHeader('Content-Type', contentType);
        res.send(content);
      } else {
        // If it's a directory, serve index.html (SPA routing)
        this.serveIndexHtml(res);
      }
    } catch (error) {
      // For any 404 errors, serve index.html for client-side routing
      try {
        this.serveIndexHtml(res);
      } catch (indexError) {
        console.error('Error serving app:', error);
        res.status(404).send('App not found');
      }
    }
  }

  private serveIndexHtml(res: Response) {
    const filePath = this.getFilePath('index.html');
    let content = readFileSync(filePath, 'utf-8');
    
    // Update asset paths to include /app prefix
    content = content.replace(/src="\/_expo\//g, 'src="/app/_expo/');
    content = content.replace(/href="\/_expo\//g, 'href="/app/_expo/');
    content = content.replace(/href="\/assets\//g, 'href="/app/assets/');
    content = content.replace(/src="\/assets\//g, 'src="/app/assets/');
    content = content.replace(/href="\/favicon.ico"/g, 'href="/app/favicon.ico"');
    
    res.setHeader('Content-Type', 'text/html');
    res.send(content);
  }
}
