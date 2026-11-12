import { HttpInterceptorFn } from '@angular/common/http';

// Adresse des PHP-Backends (im Ordner ../api, gestartet mit: php -S localhost:8000 -t api)
export const API_URL = 'http://localhost:8000/api';

// Jede Anfrage schickt das Session-Cookie mit, damit das Backend weiss, wer eingeloggt ist.
// So muss nicht in jedem Service { withCredentials: true } stehen.
export const credentialsInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ withCredentials: true }));
