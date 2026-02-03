# RepSetGo - Fitness Tracking App 🏋️‍♂️

A comprehensive fitness tracking mobile and web application built with React Native (Expo) and NestJS.

## 🎯 Features

### Core Features
- **User Authentication** - Secure registration and login with JWT
- **Workout Tracking** - Log exercises, sets, reps, and weights
- **Workout Programs** - Pre-built programs (5/3/1, Power Builder, etc.)
- **Custom Templates** - Create and save workout templates
- **Exercise Library** - 109+ exercises with video tutorials
- **Personal Records** - Track PRs and exercise history

### Progress Tracking
- **Body Measurements** - Weight, body fat %, measurements
- **Progress Photos** - Upload and track visual progress
- **Streaks** - Daily and weekly workout streaks
- **Badges & Achievements** - Earn rewards for milestones

### Nutrition
- **Meal Logging** - Track calories, protein, carbs, fats
- **AI Meal Suggestions** - Get personalized meal recommendations
- **Recipe Generator** - AI-powered recipe creation
- **Nutrition Goals** - Set and track daily targets
- **Favorite Recipes** - Save and export recipes to PDF

### Premium Features
- **Premium Workouts** - Access to 11+ exclusive workout programs
- **AI-Powered Meal Planning** - Weekly meal plans
- **Advanced Analytics** - Detailed progress insights
- **Video Exercise Library** - 200+ exercise videos
- **Priority Support** - Direct access to support team

### Admin Panel
- User management and analytics
- Content management (workouts, exercises, videos)
- Subscription management
- System monitoring

## 🏗️ Project Structure

```
repsetgo_app/
├── nodejs_space/          # Backend (NestJS)
│   ├── src/
│   │   ├── auth/         # Authentication module
│   │   ├── workouts/     # Workout management
│   │   ├── nutrition/    # Nutrition tracking
│   │   ├── subscriptions/ # Stripe integration
│   │   ├── admin/        # Admin panel
│   │   └── ...
│   ├── prisma/           # Database schema
│   └── package.json
│
├── react_native_space/    # Frontend (React Native + Expo)
│   ├── src/
│   │   ├── screens/      # App screens
│   │   ├── components/   # Reusable components
│   │   ├── navigation/   # React Navigation setup
│   │   ├── services/     # API service layer
│   │   ├── contexts/     # React Context providers
│   │   └── ...
│   ├── app.json          # Expo configuration
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and Yarn
- PostgreSQL database
- Expo CLI (`npm install -g expo-cli`)
- Stripe account (for payments)
- (Optional) Abacus AI API key (for AI features)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd nodejs_space
   ```

2. **Install dependencies:**
   ```bash
   yarn install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Setup database:**
   ```bash
   yarn prisma generate
   yarn prisma migrate dev
   ```

5. **Start development server:**
   ```bash
   yarn start:dev
   ```

   Backend will run on `http://localhost:3000`

6. **Access API Documentation:**
   - Swagger docs: `http://localhost:3000/api-docs`
   - Admin panel: `http://localhost:3000/admin/login`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd react_native_space
   ```

2. **Install dependencies:**
   ```bash
   yarn install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your backend URL
   ```

4. **Start Expo development server:**
   ```bash
   yarn start
   ```

5. **Run on platform:**
   - Web: Press `w` in terminal or run `yarn web`
   - iOS: Press `i` or run `yarn ios` (requires macOS + Xcode)
   - Android: Press `a` or run `yarn android` (requires Android Studio)
   - Mobile device: Scan QR code with Expo Go app

## 📱 Testing on Mobile

### Using Expo Go (Easiest)

1. Install Expo Go on your device:
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Start the development server:
   ```bash
   cd react_native_space
   yarn start
   ```

3. Scan the QR code:
   - iOS: Use Camera app
   - Android: Use Expo Go app

### Building Native Apps

For production builds, use EAS Build:

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## 🗄️ Database Schema

The app uses PostgreSQL with Prisma ORM. Key models:

- **User** - User accounts and profiles
- **Workout** - Workout sessions
- **Exercise** - Exercise library
- **Template** - Workout templates
- **PersonalRecord** - PR tracking
- **BodyMeasurement** - Body measurements
- **Goal** - Fitness goals
- **Meal** - Nutrition logs
- **Subscription** - Premium subscriptions
- **Badge** - Achievement badges
- **Streak** - Activity streaks

See `nodejs_space/prisma/schema.prisma` for full schema.

## 🔐 Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
APP_ORIGIN=https://yourapp.com/
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
ABACUSAI_API_KEY=your-api-key  # Optional for AI features
```

### Frontend (.env)

```env
EXPO_PUBLIC_API_URL=https://yourapp.com/
```

## 🧪 Testing

### Backend Tests

```bash
cd nodejs_space

# Unit tests
yarn test

# E2E tests
yarn test:e2e

# Test coverage
yarn test:cov
```

### Frontend Tests

```bash
cd react_native_space

# Run tests
yarn test
```

## 📦 Deployment

### Backend Deployment

The backend can be deployed to any Node.js hosting platform:

1. Build the application:
   ```bash
   cd nodejs_space
   yarn build
   ```

2. Set environment variables on your hosting platform

3. Run migrations:
   ```bash
   yarn prisma migrate deploy
   ```

4. Start the server:
   ```bash
   yarn start:prod
   ```

### Frontend Deployment

**Web:** Deploy the Expo web build to any static hosting:

```bash
cd react_native_space
yarn expo export --platform web
# Deploy the 'dist' folder
```

**Mobile:** Use EAS Build for app store releases (see "Building Native Apps" above)

## 🎨 Tech Stack

### Backend
- **Framework:** NestJS
- **Language:** TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Authentication:** JWT + Passport
- **Payments:** Stripe
- **Documentation:** Swagger/OpenAPI
- **Email:** Nodemailer
- **AI:** Abacus AI (optional)

### Frontend
- **Framework:** React Native + Expo
- **Language:** TypeScript
- **Navigation:** React Navigation
- **UI Library:** React Native Paper (Material Design)
- **State Management:** React Context + Hooks
- **HTTP Client:** Axios
- **Storage:** Expo SecureStore + AsyncStorage
- **Media:** Expo Image Picker, Camera, AV

## 🔧 Development Scripts

### Backend

```bash
yarn start:dev      # Start development server with hot reload
yarn build          # Build for production
yarn start:prod     # Start production server
yarn test           # Run unit tests
yarn test:e2e       # Run end-to-end tests
yarn prisma:studio  # Open Prisma Studio (database GUI)
yarn lint           # Lint code
yarn format         # Format code with Prettier
```

### Frontend

```bash
yarn start          # Start Expo dev server
yarn web            # Run on web browser
yarn ios            # Run on iOS simulator
yarn android        # Run on Android emulator
yarn test           # Run tests
```

## 📄 API Documentation

Full API documentation is available via Swagger UI:

- **Local:** http://localhost:3000/api-docs
- **Production:** https://repsetgo.abacusai.app/api-docs

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is private and proprietary.

## 🐛 Known Issues

- Expo tunnel preview may show yarn script errors (doesn't affect functionality)
- Some Expo web features differ from native mobile experience

## 📞 Support

For support or questions:
- Create an issue in GitHub
- Contact: [your-email@example.com]

## 🙏 Acknowledgments

- Exercise data and videos from various fitness sources
- AI features powered by Abacus AI
- Payment processing by Stripe
- Icons from @expo/vector-icons

---

**Built with ❤️ by the RepSetGo Team**
