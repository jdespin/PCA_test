import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private _isLoading = signal(false);
  public isLoading = this._isLoading.asReadonly();

  private _activeRequests = 0;

  show() {
    this._activeRequests++;
    this._isLoading.set(true);
  }

  hide() {
    this._activeRequests--;
    if (this._activeRequests <= 0) {
      this._activeRequests = 0;
      this._isLoading.set(false);
    }
  }
}
