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
    
    // Fix asset paths to work under /app route
    content = content.replace(
      /<head>/i,
      '<head><base href="/app/">'
    );
    
    res.setHeader('Content-Type', 'text/html');
    res.send(content);
  }
}
