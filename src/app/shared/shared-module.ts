import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Plus, ArrowLeft, LogOut,
  Pencil, Tag, Trash2, RotateCcw,
  Smartphone, Watch, Headphones, MoreHorizontal, LayoutGrid,
  ChevronDown, Check,
  Upload, CircleAlert, X, Image, Camera, ImagePlus,
} from 'lucide-angular';

import { AdminNavbarComponent } from './components/admin-navbar/admin-navbar.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { LayoutComponent } from './layout/layout.component';
import { CustomSelectComponent } from './components/custom-select/custom-select.component';

@NgModule({
  declarations: [AdminNavbarComponent, StatusBadgeComponent, LayoutComponent, CustomSelectComponent],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    LucideAngularModule.pick({
      Plus, ArrowLeft, LogOut,
      Pencil, Tag, Trash2, RotateCcw,
      Smartphone, Watch, Headphones, MoreHorizontal, LayoutGrid,
      ChevronDown, Check,
      Upload, CircleAlert, X, Image, Camera, ImagePlus,
    }),
  ],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    LucideAngularModule,
    AdminNavbarComponent,
    StatusBadgeComponent,
    LayoutComponent,
    CustomSelectComponent,
  ],
})
export class SharedModule {}
