import { Routes } from '@angular/router';

export const routes: Routes = [

    { 
        path: '', 
        pathMatch: 'full',
        loadComponent: () => import('./home/home.component').then((c) => c.HomeComponent)
    },{
       path: 'popup',
       loadComponent: () => import('./pop-up/pop-up.component').then((c) => c.PopUpComponent)
    }
    
];