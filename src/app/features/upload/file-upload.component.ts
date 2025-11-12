import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { CsFloatSoldType } from '../../shared/types/csfloat-sold.interface';
import { CsFloatPurchasedType } from '../../shared/types/csfloat-purchased.interface';

@Component({
  selector: 'app-file-upload',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="upload-container">
      <mat-card class="upload-card">
        <mat-card-header>
          <mat-card-title>Upload CSFloat Trade Data</mat-card-title>
          <mat-card-subtitle>Upload your sold and purchased trade history files</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="upload-section">
            <div class="file-upload-box"
                 [class.has-file]="soldFileName()"
                 (click)="soldFileInput.click()"
                 (dragover)="onDragOver($event)"
                 (drop)="onDrop($event, 'sold')">
              <input
                #soldFileInput
                type="file"
                accept=".json"
                (change)="onFileSelected($event, 'sold')"
                hidden
              />
              <mat-icon>{{ soldFileName() ? 'check_circle' : 'cloud_upload' }}</mat-icon>
              <h3>{{ soldFileName() || 'Sold Items Data' }}</h3>
              <p>{{ soldFileName() ? 'File loaded' : 'Click or drag file here' }}</p>
            </div>

            <div class="file-upload-box"
                 [class.has-file]="purchasedFileName()"
                 (click)="purchasedFileInput.click()"
                 (dragover)="onDragOver($event)"
                 (drop)="onDrop($event, 'purchased')">
              <input
                #purchasedFileInput
                type="file"
                accept=".json"
                (change)="onFileSelected($event, 'purchased')"
                hidden
              />
              <mat-icon>{{ purchasedFileName() ? 'check_circle' : 'cloud_upload' }}</mat-icon>
              <h3>{{ purchasedFileName() || 'Purchased Items Data' }}</h3>
              <p>{{ purchasedFileName() ? 'File loaded' : 'Click or drag file here' }}</p>
            </div>
          </div>

          <div class="action-buttons">
            <button mat-raised-button color="primary"
                    [disabled]="!canProceed()"
                    (click)="goToDashboard()">
              View Analytics
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .upload-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .upload-card {
      max-width: 800px;
      width: 100%;
    }

    mat-card-header {
      margin-bottom: 24px;
    }

    .upload-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }

    .file-upload-box {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 40px 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background-color: #fafafa;
    }

    .file-upload-box:hover {
      border-color: #667eea;
      background-color: #f0f0f0;
    }

    .file-upload-box.has-file {
      border-color: #4caf50;
      background-color: #e8f5e9;
    }

    .file-upload-box mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #999;
      margin-bottom: 16px;
    }

    .file-upload-box.has-file mat-icon {
      color: #4caf50;
    }

    .file-upload-box h3 {
      margin: 0 0 8px 0;
      color: #333;
    }

    .file-upload-box p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .action-buttons {
      display: flex;
      justify-content: center;
      padding-top: 16px;
    }

    .action-buttons button {
      min-width: 200px;
    }
  `]
})
export class FileUploadComponent {
  protected soldFileName = signal<string | null>(null);
  protected purchasedFileName = signal<string | null>(null);

  constructor(
    private analyticsService: AnalyticsService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  onFileSelected(event: Event, type: 'sold' | 'purchased'): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0], type);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent, type: 'sold' | 'purchased'): void {
    event.preventDefault();
    event.stopPropagation();

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.handleFile(event.dataTransfer.files[0], type);
    }
  }

  private handleFile(file: File, type: 'sold' | 'purchased'): void {
    if (!file.name.endsWith('.json')) {
      this.snackBar.open('Please upload a JSON file', 'Close', { duration: 3000 });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (type === 'sold') {
          this.analyticsService.uploadSoldData(data as CsFloatSoldType);
          this.soldFileName.set(file.name);
          this.snackBar.open('Sold data uploaded successfully', 'Close', { duration: 3000 });
        } else {
          this.analyticsService.uploadPurchasedData(data as CsFloatPurchasedType);
          this.purchasedFileName.set(file.name);
          this.snackBar.open('Purchased data uploaded successfully', 'Close', { duration: 3000 });
        }
      } catch (error) {
        this.snackBar.open('Error parsing JSON file', 'Close', { duration: 3000 });
        console.error('Error parsing file:', error);
      }
    };
    reader.readAsText(file);
  }

  protected canProceed(): boolean {
    return this.soldFileName() !== null || this.purchasedFileName() !== null;
  }

  protected goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
