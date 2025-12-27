# Hotel FrontEnd - AI Coding Guidelines

## Project Overview
Angular 21 standalone application for hotel management with CRUD operations for rooms, clients, reservations, and invoices. Uses Bootstrap for styling and ApexCharts for data visualization.

## Architecture
- **Standalone Components**: All components are standalone with explicit imports (CommonModule, FormsModule)
- **Service Layer**: Injectable services handle HTTP API calls to backend
- **Routing**: Eager-loaded routes in `app.routes.ts`, no lazy loading or guards
- **State Management**: None - components manage local state, services handle data fetching
- **API Integration**: Direct HTTP calls with RxJS Observables, responses wrapped in `{ data: T[] }` for collections

## Key Patterns

### API Communication
- **Base URLs**: Hardcoded in services (`http://localhost:3000` for rooms, `http://localhost:5204/api/Auth` for auth)
- **Response Format**: List endpoints return `{ data: Entity[] }`, e.g., `roomService.getRooms()` → `Observable<{ data: Room[] }>`
- **Error Handling**: Use `subscribe({ next: ..., error: (err) => this.error = err.error?.message || 'Default message' })`
- **Auth**: JWT stored in localStorage, no HTTP interceptors

### Component Structure
- **Forms**: Template-driven with `[(ngModel)]`, basic validation (required fields checked in methods)
- **Data Display**: Client-side filtering with `filtered` array, search by multiple fields
- **CRUD Operations**: Create/update triggers `load()` to refresh data, delete with confirm dialog
- **Example**: See `src/app/pages/rooms/rooms.component.ts` for typical CRUD with filters

### Styling & UI
- **Framework**: Bootstrap classes (cards, tables, forms), custom SCSS in component files
- **Charts**: ApexCharts for dashboard visualizations, configured in component TypeScript
- **Icons**: Unicode emojis in templates (🏨, ➕)

### Development Workflow
- **Build/Test**: `npm start` (ng serve), `npm test` (Vitest), `ng build` for production
- **Code Style**: Prettier with 100 char width, single quotes, Angular HTML parser
- **Dependencies**: Angular Material installed but unused; prefer Bootstrap components

## Conventions
- **File Naming**: Standard Angular (component.ts, component.html, component.scss)
- **Models**: Simple interfaces in `src/app/models/`, separate create/update types when needed
- **Services**: One service per entity, methods: `getEntities()`, `create()`, `delete(id)`
- **No Advanced Features**: No NgRx, no guards, no interceptors - keep it simple

## Common Tasks
- **Add New Entity**: Create model interface, service with CRUD methods, component with form/table/filters
- **API Integration**: Follow existing service patterns, handle `{ data: [] }` wrapper
- **UI Components**: Use Bootstrap classes, add to component imports if needed
- **Charts**: Follow dashboard pattern with ApexChart options in TypeScript

Reference: `src/app/services/room.service.ts`, `src/app/pages/rooms/rooms.component.ts`, `src/app/pages/dashboard/dashboard.component.ts`</content>
<parameter name="filePath">c:\Users\rabim\source\repos\solutionnaires\Hotel-FrontEnd\.github\copilot-instructions.md