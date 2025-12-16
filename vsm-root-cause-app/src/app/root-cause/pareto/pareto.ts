/**
 * Pareto chart component (RCA).
 *
 * Why:
 * - Makes it obvious which drivers account for most mismatches.
 * - Uses Chart.js directly (keeps dependencies simple and avoids Angular wrapper issues).
 */
import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';

@Component({
  selector: 'app-pareto',
  standalone: false,
  templateUrl: './pareto.html',
  styleUrl: './pareto.css',
})
export class Pareto {
  @Input({ required: true }) pareto: Record<string, string>[] = [];

  @ViewChild('paretoCanvas', { static: true }) private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  private chart: Chart | null = null;

  constructor() {
    // Register only what we use (small + explicit).
    Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pareto']) this.renderChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.chart = null;
  }

  /**
   * Render (or re-render) the chart.
   * We destroy previous instances to avoid Chart.js “already initialized” issues.
   */
  private renderChart(): void {
    if (!this.canvasRef) return;

    const labels = this.pareto.map((r) => r['Root Cause'] ?? r['Root Cause '] ?? 'Root Cause');
    const counts = this.pareto.map((r) => Number((r['Mismatch Count'] ?? '0').replace(/,/g, '')) || 0);

    this.chart?.destroy();
    this.chart = new Chart(this.canvasRef.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Mismatch Count',
            data: counts,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
        },
      },
    });
  }
}
