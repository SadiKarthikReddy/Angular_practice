import { Component, Signal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from "@angular/router";

@Component({
    selector: 'app-navbar',
    imports: [CommonModule, RouterLink],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.css'
})
export class NavbarComponent {
    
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
    }

    deleteName(){
        localStorage.removeItem('name');
    }

}
