import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, HostListener, input, NgZone, OnInit, signal, ViewChild, viewChild } from '@angular/core';
import { PositionAwareButtonDirective } from '../directives/position-aware-button.directive';
import { CascadeRevealDirective } from '../cascade-reveal.directive';
import { HexagonalCiperMatrixComponent } from '../animations/hexagonal-ciper-matrix/hexagonal-ciper-matrix.component';
import { OrbitalClusterComponent } from '../animations/orbital-cluster/orbital-cluster.component';

interface Dot {
    x: number;
    y: number;
    size: number;
    color: string;
    vx: number;
    vy: number;
}

@Component({
    selector: 'app-home',
    imports: [CascadeRevealDirective, PositionAwareButtonDirective, HexagonalCiperMatrixComponent, OrbitalClusterComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './home.component.html',
    styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit {

    constructor(private ngZone: NgZone) { }

    name = localStorage.getItem('name') || 'Guest';
    showName = signal(false);

    ngOnInit(): void {
        setTimeout(() => {
            this.showName.set(true);
        }, 500);
    }

    @ViewChild('dotsBanner') dotsBlock!: ElementRef<HTMLDivElement>;
    @ViewChild('dots') canvasAnimation!: ElementRef<HTMLCanvasElement>;

    public isVisible = false;

    private ctx!: CanvasRenderingContext2D;
    private dotsArray: Dot[] = [];

    private mouseCoords: { x: number | null, y: number | null } = { x: null, y: null };

    private colors = [
        '#5109EE', '#3D07B2', '#3D07B2', '#14023B',
        '#7A40F1', '#A378F5', '#CCB0F8', '#0933EE', '#A009EE'
    ];

    ngAfterViewInit(): void {

        setTimeout(() => {
            this.isVisible = true;
        }, 300);

        const canvas = this.canvasAnimation.nativeElement;
        const banner = this.dotsBlock.nativeElement;

        const context = canvas.getContext('2d');
        if (!context) return;
        this.ctx = context;

        this.initCanvas();
        this.createDots();

        // Mouse Move Event - Just update the coordinates
        banner.addEventListener('mousemove', (event: MouseEvent) => {
            const bannerRect = banner.getBoundingClientRect();
            this.mouseCoords = {
                x: event.clientX - bannerRect.left,
                y: event.clientY - bannerRect.top
            };
        });

        banner.addEventListener('mouseout', () => {
            this.mouseCoords = { x: null, y: null };
        });

        // Run the animation loop OUTSIDE of Angular to prevent lag
        this.ngZone.runOutsideAngular(() => {
            this.animate();
        });
    }

    @HostListener('window:resize')
    onResize(): void {
        if (!this.ctx) return;
        this.initCanvas();
        this.createDots();
    }

    private initCanvas(): void {
        const canvas = this.canvasAnimation.nativeElement;
        const banner = this.dotsBlock.nativeElement;
        canvas.width = banner.offsetWidth;
        canvas.height = banner.offsetHeight;
    }

    private createDots(): void {
        const canvas = this.canvasAnimation.nativeElement;
        this.dotsArray = [];

        for (let index = 0; index < 35; index++) {
            this.dotsArray.push({
                x: Math.floor(Math.random() * canvas.width),
                y: Math.floor(Math.random() * canvas.height),
                size: Math.random() * 2 + 3,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                // Give each dot a random speed between -1 and 1
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2
            });
        }
    }

    private animate = (): void => {
        const canvas = this.canvasAnimation.nativeElement;

        this.ctx.clearRect(0, 0, canvas.width, canvas.height);

        this.dotsArray.forEach(dot => {

            dot.x += dot.vx;
            dot.y += dot.vy;

            if (dot.x <= 0 || dot.x >= canvas.width) dot.vx *= -1;
            if (dot.y <= 0 || dot.y >= canvas.height) dot.vy *= -1;

            this.ctx.fillStyle = dot.color;
            this.ctx.beginPath();
            this.ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
            this.ctx.fill();

            if (this.mouseCoords.x !== null && this.mouseCoords.y !== null) {
                const distance = Math.sqrt((this.mouseCoords.x - dot.x) ** 2 + (this.mouseCoords.y - dot.y) ** 2);

                if (distance < 280) {
                    this.ctx.strokeStyle = dot.color;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(dot.x, dot.y);
                    this.ctx.lineTo(this.mouseCoords.x, this.mouseCoords.y);
                    this.ctx.stroke();
                }
            }
        });

        requestAnimationFrame(this.animate);
    }

}
