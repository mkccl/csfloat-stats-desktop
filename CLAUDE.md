# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CSFloat Stats Desktop is an Electron-based desktop application built with Angular 20. The application uses standalone components and signals, following modern Angular patterns with strict TypeScript configuration. Electron enables the Angular web app to run as a native desktop application on Windows, macOS, and Linux.

## Development Commands

**Start development server:**
```bash
npm start
# or
ng serve
```
Development server runs at http://localhost:4200/ with automatic reload.

**Build the application:**
```bash
npm run build           # Production build (optimized)
ng build --watch --configuration development   # Development build with watch mode
```
Build artifacts output to `dist/` directory.

**Run tests:**
```bash
npm test                # Run all tests with Karma
ng test                 # Same as above
```

**Code generation:**
```bash
ng generate component component-name    # Generate new component
ng generate --help                      # See all available schematics
```

**Electron development:**
```bash
npm run electron:dev        # Start Angular dev server + Electron app
npm run electron:start      # Start Electron app only (requires dev server running)
npm run electron:build      # Compile Electron TypeScript files
npm run electron:package    # Build and package the app for distribution
```

## Architecture

**Application Structure:**
- Entry point: `src/main.ts` bootstraps the root `App` component using `bootstrapApplication()`
- Root component: `src/app/app.ts` (class name: `App`, selector: `app-root`)
- Configuration: `src/app/app.config.ts` defines providers including routing and zone change detection
- Routing: `src/app/app.routes.ts` defines application routes (currently empty)

**Key Patterns:**
- Uses standalone components (no NgModules)
- Uses Angular signals for reactive state (see `signal()` in App component)
- Strict TypeScript settings enabled (strict mode, noImplicitReturns, noFallthroughCasesInSwitch, etc.)
- Component prefix: `app` (defined in angular.json)

**Component Naming:**
- Component classes use PascalCase without "Component" suffix (e.g., `App` not `AppComponent`)
- Component files follow pattern: `component-name.ts`, `component-name.html`, `component-name.css`

**Configuration Files:**
- `angular.json`: Angular CLI project configuration, build budgets (500kB warning, 1MB error)
- `tsconfig.json`: Base TypeScript config with strict settings and Angular compiler options
- `tsconfig.app.json`: Application-specific TypeScript config
- `tsconfig.spec.json`: Test-specific TypeScript config
- `tsconfig.electron.json`: Electron-specific TypeScript config (CommonJS modules, outputs to `dist-electron/`)
- `electron-builder.json`: Electron packaging and distribution configuration

**Code Formatting:**
- Prettier configured with 100 character line width and single quotes
- Angular parser used for HTML files

## Electron Architecture

**Electron Process Structure:**
- Main process: `electron.main.ts` - Node.js process that creates browser windows and handles native OS interactions
- Preload script: `electron.preload.ts` - Secure bridge between main and renderer processes using `contextBridge`
- Renderer process: Angular application running in Chromium browser window

**Development vs Production:**
- Development mode: Electron loads Angular app from `http://localhost:4200` (dev server must be running)
- Production mode: Electron loads Angular app from built files in `dist/csfloat-stats-desktop/browser/`

**Security:**
- `nodeIntegration: false` - Node.js APIs disabled in renderer for security
- `contextIsolation: true` - Isolates preload scripts from renderer context
- Communication between main and renderer processes should use preload script with `contextBridge`

**Build Output:**
- `dist-electron/` - Compiled Electron TypeScript files (main process)
- `dist/` - Angular build output (renderer process)
- `release/` - Packaged Electron application installers

## Application Features

**CSFloat Trading Analytics:**
- Analyzes CS:GO/CS2 trading data from CSFloat marketplace
- Users upload two JSON files: sold items and purchased items
- Provides comprehensive analytics dashboard with metrics and charts

**Data Management:**
- Service: `src/app/core/services/analytics.service.ts` handles all data processing and calculations
- Session-only storage (no persistence)
- Uses Angular signals for reactive state management

**Key Components:**
- `FileUploadComponent` (src/app/features/upload/) - Drag-and-drop file upload interface
- `DashboardComponent` (src/app/features/dashboard/) - Main analytics view with date range selector
- `StatsCardsComponent` - Displays 7 key metrics cards
- `SalesPurchasesChartComponent` - Line chart showing sales (green) vs purchases (red) over time
- `ProfitChartComponent` - Area chart showing cumulative profit/loss

**Analytics Metrics:**
- Total Profit/Loss (Gross Profit = Sales - Purchases)
- Total Sales Amount
- Total Purchases Amount
- Items Sold Count
- Items Purchased Count
- Average Profit Per Item
- Win Rate (percentage of items sold above average purchase price)

**Date Range Filters:**
- Last 24 Hours (daily)
- Last 7 Days (weekly)
- Last 14 Days
- Last Month
- Last Year
- All Time
- Custom range (planned)

**Data Interfaces:**
- `CsFloatSoldType` - Interface for sold items data (src/app/shared/types/csfloat-sold.interface.ts)
- `CsFloatPurchasedType` - Interface for purchased items data (src/app/shared/types/csfloat-purchased.interface.ts)
- Both contain `trades` array and `count` properties
- Trade data includes contract details, buyer/seller info, items, prices, timestamps

**Chart Library:**
- Uses ApexCharts (ng-apexcharts) for interactive, responsive charts
- Sales chart uses green (#4caf50) for revenue
- Purchases chart uses red (#f44336) for costs
- Profit chart dynamically changes color based on positive/negative total

**UI Framework:**
- Angular Material for consistent, modern UI components
- Azure Blue theme (prebuilt Material theme)
- Responsive grid layouts for cards and charts
