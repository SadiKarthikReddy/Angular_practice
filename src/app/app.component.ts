import { Component, HostListener, inject, OnInit, Renderer2 } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './navbar/navbar.component';
import { Title } from '@angular/platform-browser';
import { PopUpComponent } from "./pop-up/pop-up.component";
import { CommonModule, DOCUMENT } from '@angular/common';
import { WeatherComponent } from './weather/weather.component';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, NavbarComponent, PopUpComponent, CommonModule, WeatherComponent],
    templateUrl: './app.component.html',
    styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
    
    private titleService = inject(Title);
    private document = inject(DOCUMENT);
    private renderer = inject(Renderer2);

    private thumb!: HTMLElement;
    private timeoutId: any;
    
    // Math & Dragging State Variables
    private isDragging = false;
    private startY = 0;
    private startScrollTop = 0;
    private currentThumbHeight = 0;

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

        // 1. Create the scrollbar element and attach it to the page
        this.thumb = this.renderer.createElement('div');
        this.renderer.addClass(this.thumb, 'global-floating-thumb');
        this.renderer.appendChild(this.document.body, this.thumb);

        // 2. Listen for the user clicking/grabbing the scrollbar
        this.renderer.listen(this.thumb, 'mousedown', (e: MouseEvent) => {
            e.preventDefault(); 
            this.isDragging = true;
            
            // Record exact starting positions
            this.startY = e.clientY;
            this.startScrollTop = window.scrollY || this.document.documentElement.scrollTop;
            
            // Add CSS classes for visual feedback and to stop text highlighting
            this.renderer.addClass(this.thumb, 'is-active');
            this.renderer.addClass(this.document.body, 'is-dragging-scrollbar');
            
            // Stop the hide timer so it doesn't vanish while holding it
            if (this.timeoutId) clearTimeout(this.timeoutId);
        });

        // Run math once on load
        this.updateThumb();
    }
    // --- EVENT: Standard Mouse Wheel Scrolling ---
    @HostListener('window:scroll') 
    onWindowScroll() {
        this.updateThumb();
        this.renderer.setStyle(this.thumb, 'opacity', '1'); // Show it

        // Only start the auto-hide countdown if we aren't currently dragging
        if (!this.isDragging) {
            this.startHideTimer();
        }
    }

    // --- EVENT: Dragging the Mouse ---
    @HostListener('document:mousemove', ['$event'])
    onMouseMove(e: MouseEvent) {
        if (!this.isDragging) return;

        const docElement = this.document.documentElement;
        const scrollHeight = docElement.scrollHeight;
        const clientHeight = docElement.clientHeight;
        
        // The Math: Convert mouse pixels to document scroll pixels
        const maxScrollTop = scrollHeight - clientHeight;
        const maxThumbTop = clientHeight - this.currentThumbHeight;

        const deltaY = e.clientY - this.startY;
        const scrollAmount = (deltaY / maxThumbTop) * maxScrollTop;
        
        // Force the browser to scroll!
        window.scrollTo({ 
            top: this.startScrollTop + scrollAmount, 
            behavior: 'instant' // CRITICAL: 'instant' prevents massive drag lag
        });
    }

    // --- EVENT: Letting go of the click ---
    @HostListener('document:mouseup')
    onMouseUp() {
        if (this.isDragging) {
            this.isDragging = false;
            
            // Remove visual active states
            this.renderer.removeClass(this.thumb, 'is-active');
            this.renderer.removeClass(this.document.body, 'is-dragging-scrollbar');
            
            // Restart the countdown to hide the scrollbar
            this.startHideTimer(); 
        }
    }

    // --- HELPER: The 2.5 second auto-hide timer ---
    private startHideTimer() {
        if (this.timeoutId) clearTimeout(this.timeoutId);

        this.timeoutId = setTimeout(() => {
            this.renderer.setStyle(this.thumb, 'opacity', '0');
        }, 2500);
    }

    // --- HELPER: The Math Engine ---
    private updateThumb() {
        const docElement = this.document.documentElement;
        const scrollHeight = docElement.scrollHeight; // Total app height
        const clientHeight = docElement.clientHeight; // Screen height
        const scrollTop = window.scrollY || docElement.scrollTop;

        // If page is short, hide the scrollbar completely
        if (scrollHeight <= clientHeight) {
            this.renderer.setStyle(this.thumb, 'display', 'none');
        return;
        } else {
            this.renderer.setStyle(this.thumb, 'display', 'block');
        }

        // Calculate how tall the thumb should be (minimum 30px so it's clickable)
        this.currentThumbHeight = Math.max((clientHeight / scrollHeight) * clientHeight, 30);
        this.renderer.setStyle(this.thumb, 'height', `${this.currentThumbHeight}px`);

        // Calculate where it should sit on the screen
        const maxScrollTop = scrollHeight - clientHeight;
        const scrollPercentage = scrollTop / maxScrollTop;
        const maxThumbTop = clientHeight - this.currentThumbHeight;
        
        const thumbTop = scrollPercentage * maxThumbTop;
        this.renderer.setStyle(this.thumb, 'top', `${thumbTop}px`);
    }

    // --- CLEANUP ---
    ngOnDestroy() {
        if (this.timeoutId) clearTimeout(this.timeoutId);
        if (this.thumb && this.thumb.parentNode) {
            this.renderer.removeChild(this.document.body, this.thumb);
        }
    }
}
