# Pomodoro Timer Web App

A modern, responsive Pomodoro timer web application built with React, TypeScript, and Tailwind CSS. This app helps you stay focused and productive using the Pomodoro Technique.

## Features

### 🍅 Core Pomodoro Functionality
- **25-minute work sessions** with customizable durations
- **5-minute short breaks** and **15-minute long breaks**
- **Automatic session progression** (work → break → work)
- **Long break intervals** (every 4 work sessions by default)
- **Session cycle tracking** with automatic reset

### 📋 Task Management
- **Add, edit, and delete tasks** for each work session
- **Current task highlighting** to stay focused
- **Task completion tracking** with visual indicators
- **Task persistence** across browser sessions

### 📊 Statistics & Analytics
- **Session history tracking** with detailed logs
- **Weekly productivity overview** with visual charts
- **Total work time calculation** and averages
- **Recent session display** with task information

### ⚙️ Customization
- **Customizable timer durations** (work, short break, long break)
- **Adjustable long break intervals** (2-10 sessions)
- **Auto-start next session** option
- **Theme selection** (light, dark, system)

### 🔔 Notifications & Alerts
- **Web notifications** for session completion
- **Audio alerts** with customizable sounds
- **Visual session completion** indicators
- **Countdown timers** for auto-start

### 🎨 Modern UI/UX
- **Responsive design** for all device sizes
- **Smooth animations** with Framer Motion
- **Dark/light theme support** with system preference detection
- **Accessible design** with keyboard navigation
- **Beautiful circular progress indicators**

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   cd /Users/suim/Downloads/PomodoroWeb
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to see the app running.

### Building for Production

```bash
npm run build
```

This creates a `build` folder with optimized production files.

## Usage

### Basic Workflow
1. **Add tasks** you want to work on
2. **Select a current task** to focus on
3. **Start the timer** for a 25-minute work session
4. **Take a break** when the session completes
5. **Repeat** the cycle for maximum productivity

### Settings Configuration
- Click the **Settings** button (gear icon) to customize:
  - Work session duration (1-60 minutes)
  - Short break duration (1-30 minutes)
  - Long break duration (5-60 minutes)
  - Long break interval (2-10 sessions)
  - Theme preference (light/dark/system)

### Statistics View
- Click the **Statistics** button (chart icon) to view:
  - Total sessions completed
  - Work time statistics
  - Recent session history
  - Weekly productivity overview

## Technology Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful icon library
- **Web APIs** - Notifications, Audio, Local Storage

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

**Note**: Web notifications require HTTPS in production or localhost for development.

## Deployment

### Netlify (Recommended)
1. Build the project: `npm run build`
2. Drag the `build` folder to [Netlify Drop](https://app.netlify.com/drop)
3. Your app will be live instantly!

### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts to deploy

### GitHub Pages
1. Build the project: `npm run build`
2. Push the `build` folder to a `gh-pages` branch
3. Enable GitHub Pages in repository settings

## Data Persistence

The app uses **localStorage** to persist:
- Timer settings and preferences
- Task lists and completion status
- Session history and statistics
- Theme preferences

All data is stored locally in your browser and will persist between sessions.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- Inspired by the original Pomodoro Technique by Francesco Cirillo
- Icons provided by [Lucide](https://lucide.dev/)
- Animations powered by [Framer Motion](https://www.framer.com/motion/)

---

**Happy Pomodoro-ing! 🍅**
