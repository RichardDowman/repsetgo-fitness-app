import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { join } from 'path';
import { readFileSync, existsSync } from 'fs';

@Controller('admin')
export class AdminPanelController {
  private getFilePath(filename: string): string {
    const paths = [
      join(process.cwd(), 'dist', 'admin-panel', 'public', filename),
      join(process.cwd(), 'src', 'admin-panel', 'public', filename),
      join(__dirname, 'public', filename),
    ];
    
    for (const path of paths) {
      if (existsSync(path)) {
        return path;
      }
    }
    
    throw new Error(`File not found: ${filename}`);
  }

  @Get('login.html')
  @Get('login')
  @Get('')
  async getLogin(@Res({ passthrough: false }) res: Response) {
    try {
      const filePath = this.getFilePath('login.html');
      const content = readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', 'text/html');
      res.send(content);
    } catch (error) {
      res.status(404).send('Admin panel not found');
    }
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
}
