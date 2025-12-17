import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

// Initialize test token BEFORE Angular bootstrap
if (!localStorage.getItem('authToken')) {
  const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LXVzZXItMTIzIiwib3JnYW5pemF0aW9uSWQiOiJvcmctZGVmYXVsdCIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSJ9.oTwhJjdO5ssV7kYnXT_qYPzq58D5pWGju29yXRIgOik';
  localStorage.setItem('authToken', mockToken);
  console.log('[main.ts] Test token initialized in localStorage');
} else {
  console.log('[main.ts] Test token already exists in localStorage');
}

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
