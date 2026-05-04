import { Injectable, signal } from '@angular/core';

export const CommonName = signal<string|null>('Guest');

@Injectable({
    providedIn: 'root'
})

export class CommonService {
    
}
