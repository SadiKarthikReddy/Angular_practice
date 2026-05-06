import { Component, inject, Signal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from "@angular/router";

@Component({
    selector: 'app-navbar',
    imports: [CommonModule, RouterLink],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.css'
})
export class NavbarComponent {
    
    router = inject(Router);

    navBar:boolean = false;
    view:boolean = false;

    openNavbar(){
        this.navBar = !this.navBar;
        this.view = !this.view;
    }

    changeName(){
        const popup = document.querySelector('#hs-scale-animation-modal') as HTMLElement;
        if (popup && typeof window !== 'undefined' && (window as any).HSOverlay) (window as any).HSOverlay.open(popup);
        this.openNavbar();
        this.router.navigateByUrl('/',{skipLocationChange:true}).then(()=>{this.router.navigate([this.router.url])});
    }

    deleteName(){
        localStorage.removeItem('name');
    }

}
