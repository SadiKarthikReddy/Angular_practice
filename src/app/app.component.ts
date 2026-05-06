import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './navbar/navbar.component';
import { Meta, Title } from '@angular/platform-browser';
import { PopUpComponent } from "./pop-up/pop-up.component";
import { CommonModule } from '@angular/common';
import { WeatherComponent } from './weather/weather.component';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, NavbarComponent, PopUpComponent, CommonModule, WeatherComponent],
    templateUrl: './app.component.html',
    styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
    
    private titleService = inject(Title);
    private metaService = inject(Meta);

    ngOnInit(): void {
        this.titleService.setTitle('Meow Practice');
        
        if(localStorage.getItem('name')==null){
            setTimeout(()=>{
                const popup = document.querySelector('#hs-scale-animation-modal') as HTMLElement;
                
                if (popup && typeof window !== 'undefined' && (window as any).HSOverlay) {
                    (window as any).HSOverlay.open(popup);
                }
            },500);
        }
    }

}
