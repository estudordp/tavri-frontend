import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { definePreset } from '@primeng/themes';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { tenantInterceptor } from './core/interceptors/tenant.interceptor';

const TavriPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#F2F5F8',
      100: '#E3E9EF',
      200: '#C7D3DE',
      300: '#A4B7C8',
      400: '#64849E',
      500: '#2B3A4A',
      600: '#243140',
      700: '#1D2733',
      800: '#16202B',
      900: '#101821',
      950: '#0A1016'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' }), withViewTransitions()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, tenantInterceptor])),
    provideAnimations(),
    providePrimeNG({
      theme: {
        preset: TavriPreset,
        options: {
          darkModeSelector: '.dark'
        }
      },
      ripple: true,
      inputStyle: 'outlined'
    })
  ]
};
