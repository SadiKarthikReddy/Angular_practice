import { AfterViewInit, Directive, ElementRef, OnDestroy, Renderer2 } from '@angular/core';

@Directive({
    selector: '[appCascadeReveal]'
})

export class CascadeRevealDirective implements AfterViewInit, OnDestroy {

    constructor(private el: ElementRef, private renderer: Renderer2) { }

    private observer: IntersectionObserver | undefined;

    ngAfterViewInit(): void {
        const element = this.el.nativeElement;
        
        // 1. Get the text and clear the element
        const text = element.innerText;
        if (!text) return; // Exit if there is no text
        
        this.renderer.setProperty(element, 'innerHTML', ''); // Clear existing content
        this.renderer.addClass(element, 'cascade-host'); // Add base class

        // 2. Split text into words and wrap them in spans
        const words = text.split(' ');
        words.forEach((word: string, index: number) => {
            const span = this.renderer.createElement('span');
            const textNode = this.renderer.createText(word + '\u00A0'); // Add non-breaking space
            
            this.renderer.addClass(span, 'cascade-word');
            // Calculate delay based on the word's position
            this.renderer.setStyle(span, 'transition-delay', `${index * 60}ms`);
            
            this.renderer.appendChild(span, textNode);
            this.renderer.appendChild(element, span);
        });

        // 3. Set up the Intersection Observer (The scroll watcher)
        this.observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            // Add the 'in-view' class when it scrolls onto the screen
            this.renderer.addClass(element, 'in-view');
            this.observer?.disconnect(); // Stop watching so it only runs once
        }
        },{
            threshold: 0.15 // Trigger when 15% of the element is visible
        });

        // Start watching the element
        this.observer.observe(element);
    }

    ngOnDestroy(): void {
        this.observer?.disconnect(); // Clean up memory
    }

}
