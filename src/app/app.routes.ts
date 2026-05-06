import { Routes } from '@angular/router';

export const routes: Routes = [

    { path: '', pathMatch: 'full', loadComponent: () => import('./home/home.component').then((c) => c.HomeComponent) },
    { path: 'popup', loadComponent: () => import('./pop-up/pop-up.component').then((c) => c.PopUpComponent) },
    { path: 'practice-1', loadComponent: () => import('./practice/practice-1/practice-1.component').then((c) => c.Practice1Component) },
    { path: 'practice-2', loadComponent: () => import('./practice/practice-2/practice-2.component').then((c) => c.Practice2Component) },
    
];