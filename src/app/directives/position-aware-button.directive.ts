import { Directive, signal } from '@angular/core';

@Directive({
    selector: '[position-aware-button]',
    standalone: true,
    host: {
        '(mouseenter)': 'onMouse($event)',
        '(mouseleave)': 'onMouse($event)',
        '[style.--x.px]': 'x()',
        '[style.--y.px]': 'y()'
    }
})

export class PositionAwareButtonDirective {

    constructor() { }

    x = signal(0);
    y = signal(0);

    onMouse(event: MouseEvent) {
        const target = event.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();
        
        this.x.set(event.clientX - rect.left);
        this.y.set(event.clientY - rect.top);
    }

}
