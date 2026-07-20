import { AfterViewInit, Component, ElementRef, inject, NgZone, OnDestroy, ViewChild } from '@angular/core';

interface OrbitNode {
    angle: number;
    baseSpeed: number;
    color: string;
    x: number;
    y: number;
    zScale: number;
}

interface OrbitRing {
    radiusX: number;
    radiusY: number;
    color: string;
    nodes: OrbitNode[];
}

@Component({
    selector: 'app-orbital-cluster',
    imports: [],
    template: `
        <div #container class="relative w-full h-full overflow-hidden bg-transparent flex justify-center items-center">
      <canvas #orbitalCanvas class="absolute inset-0 w-full h-full pointer-events-none"></canvas>
    </div>
    `,
    styleUrl: './orbital-cluster.component.css'
})
export class OrbitalClusterComponent implements AfterViewInit, OnDestroy {
@ViewChild('orbitalCanvas') private canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('container') private containerRef!: ElementRef<HTMLDivElement>;
  
  private ngZone = inject(NgZone);
  private ctx: CanvasRenderingContext2D | null = null;
  private animationFrameId: number = 0;
  
  private resizeObserver!: ResizeObserver; 
  
  private blockWidth: number = 0;
  private blockHeight: number = 0;

    // Configuration
    private ringCount: number = 10;
    private nodeDensity: number = 120; 
    private baseSizeScale: number = 0.12; 
    private ringSpacingScale: number = .5;
    private tiltScale: number = 0.5;
    private rotationSpeed: number = 1.5;
    private maxConnectionDistance: number = 125;
  
  private rings: OrbitRing[] = [];
  private ringColors = ['#4fc3f7', '#81c784', '#ffd54f', '#ff8a65', '#ba68c8', '#4dd0e1', '#aed581', '#f06292'];

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d', { alpha: true }); 
    
    this.resizeObserver = new ResizeObserver(() => {
      this.setupCanvas();
      this.initSystem(); 
    });
    this.resizeObserver.observe(this.containerRef.nativeElement);

    this.ngZone.runOutsideAngular(() => {
      this.animate();
    });
  }

  private setupCanvas(): void {
    if (!this.ctx) return;
    
    const canvas = this.canvasRef.nativeElement;
    const container = this.containerRef.nativeElement;
    
    this.blockWidth = container.clientWidth;
    this.blockHeight = container.clientHeight;
    
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = this.blockWidth * dpr;
    canvas.height = this.blockHeight * dpr;
    
    this.ctx.setTransform(1, 0, 0, 1, 0, 0); 
    this.ctx.scale(dpr, dpr);
  }

  private initSystem(): void {
    this.rings = [];
    
    // CHANGED: The base radius is now calculated purely from the blockWidth.
    // It ignores blockHeight completely.
    const baseRadius = this.blockWidth * this.baseSizeScale;
    
    const nodesPerRing = Math.max(1, Math.floor(this.nodeDensity / this.ringCount));
    let remainingNodes = this.nodeDensity - (nodesPerRing * (this.ringCount - 1));

    for (let i = 0; i < this.ringCount; i++) {
      const radiusX = baseRadius + (i * baseRadius * this.ringSpacingScale);
      const radiusY = radiusX * this.tiltScale; 
      const color = this.ringColors[i % this.ringColors.length];
      
      const nodes: OrbitNode[] = [];
      const countForThisRing = (i === this.ringCount - 1) ? remainingNodes : nodesPerRing;
      
      for (let j = 0; j < countForThisRing; j++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const speed = (Math.random() * 0.002 + 0.001) * dir;
        
        nodes.push({
          angle: Math.random() * Math.PI * 2,
          baseSpeed: speed,
          color: color,
          x: 0, y: 0, zScale: 0
        });
      }
      
      this.rings.push({ radiusX, radiusY, color, nodes });
    }
  }

  private animate = (): void => {
    if (!this.ctx) return;
    
    const cx = this.blockWidth / 2;
    const cy = this.blockHeight / 2;

    this.ctx.clearRect(0, 0, this.blockWidth, this.blockHeight);

    // Core
    const coreRadius = 20;
    const coreGlow = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius * 4);
    coreGlow.addColorStop(0, 'rgba(150, 200, 255, 0.9)');
    coreGlow.addColorStop(0.2, 'rgba(80, 150, 255, 0.5)');
    coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)'); 

    this.ctx.fillStyle = coreGlow;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, coreRadius * 4, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#a6c8ff';
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, coreRadius * 0.7, 0, Math.PI * 2);
    this.ctx.fill();

    // Rings & Nodes
    const allActiveNodes: OrbitNode[] = [];

    this.rings.forEach(ring => {
      this.ctx!.beginPath();
      this.ctx!.ellipse(cx, cy, ring.radiusX, ring.radiusY, 0, 0, Math.PI * 2);
      this.ctx!.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      this.ctx!.setLineDash([2, 4]); 
      this.ctx!.lineWidth = 1;
      this.ctx!.stroke();
      this.ctx!.setLineDash([]); 

      ring.nodes.forEach(node => {
        node.angle += node.baseSpeed * this.rotationSpeed;
        node.x = cx + ring.radiusX * Math.cos(node.angle);
        node.y = cy + ring.radiusY * Math.sin(node.angle);
        node.zScale = (Math.sin(node.angle) + 1) / 2;
        
        allActiveNodes.push(node);
      });
    });

    // Connections
    this.ctx.lineWidth = 0.5;

    for (let i = 0; i < allActiveNodes.length; i++) {
      for (let j = i + 1; j < allActiveNodes.length; j++) {
        const n1 = allActiveNodes[i];
        const n2 = allActiveNodes[j];
        
        const dx = n1.x - n2.x;
        const dy = n1.y - n2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < this.maxConnectionDistance) {
          const opacity = 1 - (dist / this.maxConnectionDistance);
          const depthAlpha = (n1.zScale + n2.zScale) / 2;
          
          this.ctx.strokeStyle = `rgba(150, 180, 220, ${opacity * depthAlpha * 0.4})`;
          this.ctx.beginPath();
          this.ctx.moveTo(n1.x, n1.y);
          this.ctx.lineTo(n2.x, n2.y);
          this.ctx.stroke();
        }
      }
    }

    // Nodes
    allActiveNodes.forEach(node => {
      const radius = 1.5 + (node.zScale * 2);
      const alpha = 0.3 + (node.zScale * 0.7);

      this.ctx!.fillStyle = node.color;
      this.ctx!.globalAlpha = alpha;
      
      this.ctx!.beginPath();
      this.ctx!.arc(node.x, node.y, radius, 0, Math.PI * 2);
      this.ctx!.fill();
    });
    
    this.ctx.globalAlpha = 1.0;
    this.animationFrameId = requestAnimationFrame(this.animate);
  }

  ngOnDestroy(): void {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }
}