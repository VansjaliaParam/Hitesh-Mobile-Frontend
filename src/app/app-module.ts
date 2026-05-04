import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { SharedModule } from './shared/shared-module';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { LoginPage } from './features/login-page/login-page';
import { DashboardPage } from './features/dashboard-page/dashboard-page';
import { ProductEditorPage } from './features/product-editor-page/product-editor-page';

@NgModule({
  declarations: [App, LoginPage, DashboardPage, ProductEditorPage],
  imports: [BrowserModule, AppRoutingModule, HttpClientModule, SharedModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [App],
})
export class AppModule {}
