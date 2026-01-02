import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { join } from 'path';
import { readFileSync, existsSync } from 'fs';

@Controller('admin')
export class AdminPanelController {
  private getFilePath(filename: string): string {
    // Try multiple possible paths for different environments
    const paths = [
      // Production environment paths
      join('/run/root/app/dist/admin-panel/public', filename),
      join('/run/root/app/admin-panel/public', filename),
      // Local development paths
      join(process.cwd(), 'dist', 'admin-panel', 'public', filename),
      join(process.cwd(), 'src', 'admin-panel', 'public', filename),
      join(__dirname, '..', '..', 'admin-panel', 'public', filename),
      join(__dirname, 'public', filename),
    ];
    
    for (const path of paths) {
      if (existsSync(path)) {
        console.log(`Found file at: ${path}`);
        return path;
      }
    }
    
    console.error(`File not found: ${filename}. Tried paths:`, paths);
    throw new Error(`File not found: ${filename}`);
  }

  private serveLoginPage(res: any) {
    try {
      const filePath = this.getFilePath('login.html');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/html');
      res.send(content);
    } catch (error) {
      console.error('Error serving login page:', error);
      res.status(404).send('Admin panel not found');
    }
  }

  @Get('login.html')
  async getLoginHtml(@Res({ passthrough: false }) res: Response) {
    this.serveLoginPage(res);
  }

  @Get('login')
  async getLogin(@Res({ passthrough: false }) res: Response) {
    this.serveLoginPage(res);
  }

  @Get('')
  async getRoot(@Res({ passthrough: false }) res: Response) {
    this.serveLoginPage(res);
  }

  @Get('dashboard.html')
  async getDashboard(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('dashboard.html');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/html');
      res.send(content);
    } catch (error) {
      res.status(404).send('Dashboard not found');
    }
  }

  @Get('videos.html')
  async getVideos(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('videos.html');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/html');
      res.send(content);
    } catch (error) {
      res.status(404).send('Videos page not found');
    }
  }

  @Get('users.html')
  async getUsers(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('users.html');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/html');
      res.send(content);
    } catch (error) {
      res.status(404).send('Users page not found');
    }
  }

  @Get('styles.css')
  async getStyles(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('styles.css');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/css');
      res.send(content);
    } catch (error) {
      res.status(404).send('Styles not found');
    }
  }

  @Get('app.js')
  async getAppJs(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('app.js');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'application/javascript');
      res.send(content);
    } catch (error) {
      res.status(404).send('App.js not found');
    }
  }

  @Get('exercise-videos.html')
  async getExerciseVideos(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('exercise-videos.html');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/html');
      res.send(content);
    } catch (error) {
      res.status(404).send('Exercise videos page not found');
    }
  }
}
