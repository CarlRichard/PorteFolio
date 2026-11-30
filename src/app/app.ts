import { Component, OnDestroy, OnInit } from '@angular/core';

type FacePosition = 'front' | 'right' | 'back' | 'left' | 'top' | 'bottom';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  readonly faces: {
    id: string;
    label: string;
    number: string;
    position: FacePosition;
  }[] = [
    { id: 'presentation', label: 'Présentation', number: '01', position: 'front' },
    { id: 'projets', label: 'Projets', number: '02', position: 'right' },
    { id: 'cv', label: 'Parcours', number: '03', position: 'back' },
    { id: 'skills', label: 'Compétences', number: '04', position: 'left' },
    { id: 'contact', label: 'Contact', number: '05', position: 'top' },
    { id: 'progress', label: 'Mes atouts', number: '06', position: 'bottom' },
  ];

  activeFace = 0;
  rotationX = -16;
  rotationY = -28;
  isAutoRotating = true;
  isDragging = false;

  private autoRotationTimer?: ReturnType<typeof setInterval>;
  private resumeTimer?: ReturnType<typeof setTimeout>;
  private pointerX = 0;
  private pointerY = 0;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private pointerMoved = false;
  private pointerDownFaceIndex: number | null = null;
  private pendingClickFaceIndex: number | null = null;

  get cubeTransform(): string {
    return `rotateX(${this.rotationX}deg) rotateY(${this.rotationY}deg)`;
  }

  ngOnInit(): void {
    this.autoRotationTimer = setInterval(() => {
      if (this.isAutoRotating && !this.isDragging) this.rotationY += 0.08;
    }, 40);
  }

  ngOnDestroy(): void {
    if (this.autoRotationTimer) clearInterval(this.autoRotationTimer);
    if (this.resumeTimer) clearTimeout(this.resumeTimer);
  }

  private pauseAutoRotation(): void {
    this.isAutoRotating = false;
    if (this.resumeTimer) clearTimeout(this.resumeTimer);
  }

  private resumeAutoRotationSoon(delay = 3500): void {
    if (this.resumeTimer) clearTimeout(this.resumeTimer);
    this.resumeTimer = setTimeout(() => this.isAutoRotating = true, delay);
  }

  onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.pauseAutoRotation();
    this.isDragging = true;
    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.pointerStartX = event.clientX;
    this.pointerStartY = event.clientY;
    this.pointerMoved = false;
    const faceElement = (event.target as HTMLElement).closest('[data-face-index]') as HTMLElement | null;
    this.pointerDownFaceIndex = faceElement ? Number(faceElement.dataset['faceIndex']) : null;
    this.pendingClickFaceIndex = null;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    const deltaX = event.clientX - this.pointerX;
    const deltaY = event.clientY - this.pointerY;
    if (Math.abs(event.clientX - this.pointerStartX) > 6 || Math.abs(event.clientY - this.pointerStartY) > 6) this.pointerMoved = true;
    this.rotationY += deltaX * 0.65;
    this.rotationX -= deltaY * 0.55;
    this.rotationX = Math.max(-180, Math.min(180, this.rotationX));
    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
  }

  onPointerUp(): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.pendingClickFaceIndex = this.pointerMoved ? null : this.pointerDownFaceIndex;
    this.pointerDownFaceIndex = null;
    this.resumeAutoRotationSoon(4500);
  }

  onStageClick(event: MouseEvent): void {
    const faceIndex = this.pendingClickFaceIndex;
    this.pendingClickFaceIndex = null;
    if ((event.target as HTMLElement).closest('a, button')) return;
    if (faceIndex !== null && Number.isInteger(faceIndex)) this.selectFace(faceIndex);
  }

  private orientToFace(index: number): void {
    const position = this.faces[index].position;
    const orientations: Record<FacePosition, { x: number; y: number }> = {
      front: { x: -16, y: -28 },
      right: { x: -16, y: -118 },
      back: { x: -16, y: -208 },
      left: { x: -16, y: 62 },
      top: { x: -72, y: -28 },
      bottom: { x: 72, y: -28 },
    };
    this.rotationX = orientations[position].x;
    this.rotationY = orientations[position].y;
  }

  selectFace(index: number): void {
    if (index < 0 || index >= this.faces.length) return;
    this.pauseAutoRotation();
    this.activeFace = index;
    this.orientToFace(index);
    this.resumeAutoRotationSoon();
  }

  previousFace(): void { this.selectFace((this.activeFace - 1 + this.faces.length) % this.faces.length); }
  nextFace(): void { this.selectFace((this.activeFace + 1) % this.faces.length); }
}
