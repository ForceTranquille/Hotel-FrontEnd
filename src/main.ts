import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

// Toute la configuration (routes, HttpClient + intercepteur JWT, langue)
// est dans app.config.ts et app.routes.ts.
bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
