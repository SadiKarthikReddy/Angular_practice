import { AfterViewInit, Component, ElementRef, inject, NgZone, OnDestroy, ViewChild } from '@angular/core';

interface Hexagon {
  x: number;
  y: number;
  row: number;
  col: number;
  opacity: number;
  targetOpacity: number;
}

@Component({
    selector: 'app-hexagonal-ciper-matrix',
    standalone: true,
    imports: [],
    template: `<canvas #hexCanvas class="relative top-0 left-0 w-full h-full -z-10 pointer-events-none bg-[#020611]"></canvas>`,
    styleUrl: './hexagonal-ciper-matrix.component.css'
})
export class HexagonalCiperMatrixComponent implements AfterViewInit, OnDestroy {
    @ViewChild('hexCanvas') private canvasRef!: ElementRef<HTMLCanvasElement>;
  
    private ngZone = inject(NgZone);
    private ctx: CanvasRenderingContext2D | null = null;
    private animationFrameId: number = 0;
    private resizeListener!: () => void;

    // Mouse tracking variables
    private mouseX: number = -1000;
    private mouseY: number = -1000;
    private mouseMoveListener!: (e: MouseEvent) => void;
    private mouseLeaveListener!: () => void;

    // Hexagon Grid Settings
    private hexRadius: number = 20;
    private hexagons: Hexagon[] = [];

    ngAfterViewInit(): void {
        const canvas = this.canvasRef.nativeElement;
        this.ctx = canvas.getContext('2d');
        
        this.setupCanvas();

        this.resizeListener = () => {
        this.setupCanvas();
        };
        window.addEventListener('resize', this.resizeListener);

        // Track mouse movements for interactivity
        this.mouseMoveListener = (e: MouseEvent) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        };
        
        // Reset mouse position when cursor leaves the window
        this.mouseLeaveListener = () => {
        this.mouseX = -1000;
        this.mouseY = -1000;
        };
        
        window.addEventListener('mousemove', this.mouseMoveListener);
        window.addEventListener('mouseout', this.mouseLeaveListener);

        // CRITICAL: Run animation completely outside of Angular's change detection
        this.ngZone.runOutsideAngular(() => {
        this.animate();
        });
    }

    private setupCanvas(): void {
        if (!this.ctx) return;
        const canvas = this.canvasRef.nativeElement;
        
        // High-DPI screen support for sharp rendering
        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.generateHexGrid(width, height);
    }

    private generateHexGrid(width: number, height: number): void {
        this.hexagons = [];
        
        // Math for pointy-topped hexagons
        const dx = this.hexRadius * Math.sqrt(3);
        const dy = this.hexRadius * 1.5;
        
        // Add extra cols/rows to ensure the screen is fully covered even during resizing
        const cols = Math.ceil(width / dx) + 2;
        const rows = Math.ceil(height / dy) + 2;

        for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            // Offset odd rows to interlock the honeycomb pattern
            const x = col * dx + (row % 2 === 1 ? dx / 2 : 0);
            const y = row * dy;

            this.hexagons.push({
            x,
            y,
            row,
            col,
            opacity: 0.2, // Base faint visibility
            targetOpacity: 1
            });
        }
        }
    }

    private drawHexagon(x: number, y: number, r: number): void {
        if (!this.ctx) return;
        this.ctx.beginPath();
        for (let i = 0; i < 6; i++) {
        // 30 degree offset (Math.PI / 6) to make them pointy-topped
        const angle = (Math.PI / 3) * i - (Math.PI / 6); 
        const hx = x + r * Math.cos(angle);
        const hy = y + r * Math.sin(angle);
        if (i === 0) this.ctx.moveTo(hx, hy);
        else this.ctx.lineTo(hx, hy);
        }
        this.ctx.closePath();
    }

    private animate = (): void => {
        if (!this.ctx) return;
            const width = window.innerWidth;
            const height = window.innerHeight;

            // Clear frame entirely
            this.ctx.clearRect(0, 0, width, height);
            this.ctx.lineWidth = 1;

            // 1. Find the hexagon currently hovered by the mouse
            let activeHex: Hexagon | null = null;
            let minDist = Infinity;

            this.hexagons.forEach(hex => {
            const distToMouse = Math.sqrt(Math.pow(hex.x - this.mouseX, 2) + Math.pow(hex.y - this.mouseY, 2));
                if (distToMouse < minDist) {
                    minDist = distToMouse;
                    activeHex = hex;
                }
            });

            // 2. ACTIVATE the grid around the mouse
            if (activeHex && minDist < this.hexRadius * 1.5) {
                this.hexagons.forEach(hex => {
                    const distToActive = Math.sqrt(Math.pow(hex.x - activeHex!.x, 2) + Math.pow(hex.y - activeHex!.y, 2));
                    if (distToActive < 1) {
                        // The central hovered hexagon (brightest)
                        hex.targetOpacity = Math.max(hex.targetOpacity, 0.9);
                    } else if (distToActive < this.hexRadius * 2) {
                        // The 6 immediate neighbors
                        hex.targetOpacity = Math.max(hex.targetOpacity, 0.4);
                    }
                });
            }

            // 3. Draw all hexagons
            this.hexagons.forEach(hex => {
            // Smoothly animate current opacity towards target opacity (lerp)
            hex.opacity += (hex.targetOpacity - hex.opacity) * 0.05;

            // Slowly decay target opacity back to the baseline faint visibility
            if (hex.targetOpacity > 0.02) {
                hex.targetOpacity -= 0.015; // Increased fade out speed (previously 0.0015)
            }

            // Draw Hexagon Stroke
            this.ctx!.strokeStyle = `rgba(0, 200, 255, ${hex.opacity + 0.05})`;
            this.drawHexagon(hex.x, hex.y, this.hexRadius - 2); // -2 gives a tiny gap between hexes
            this.ctx!.stroke();

            // If bright enough, draw fill glow
            if (hex.opacity > 0.1) {
                // Subtle fill glow
                this.ctx!.fillStyle = `rgba(0, 150, 255, ${hex.opacity * 0.15})`;
                this.ctx!.fill();
            }
        });

        this.animationFrameId = requestAnimationFrame(this.animate);
    }

    ngOnDestroy(): void {
        if (this.animationFrameId) 
            cancelAnimationFrame(this.animationFrameId);
        
        window.removeEventListener('resize', this.resizeListener);
        window.removeEventListener('mousemove', this.mouseMoveListener);
        window.removeEventListener('mouseout', this.mouseLeaveListener);
    }
}
