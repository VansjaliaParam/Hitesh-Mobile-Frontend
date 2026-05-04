import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './shared/layout/layout.component';
import { AdminGuard } from './core/guards/admin.guard';
import { LoginPage } from './features/login-page/login-page';
import { DashboardPage } from './features/dashboard-page/dashboard-page';
import { ProductEditorPage } from './features/product-editor-page/product-editor-page';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginPage },
      { path: 'dashboard', component: DashboardPage, canActivate: [AdminGuard] },
      { path: 'products/new', component: ProductEditorPage, canActivate: [AdminGuard] },
      { path: 'products/:id/edit', component: ProductEditorPage, canActivate: [AdminGuard] },
      { path: '**', redirectTo: '' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
