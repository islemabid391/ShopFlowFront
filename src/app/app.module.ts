import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { MatSnackBarModule } from '@angular/material/snack-bar';

import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';
import { ProductFormComponent } from './modules/products/product-form/product-form.component';
import { CheckoutComponent } from './modules/checkout/checkout.component';
import { AdminCategoriesComponent } from './modules/admin/categories/admin-categories/admin-categories.component';
import { AdminUsersComponent } from './modules/admin/users/admin-users/admin-users.component';
import { RatingStarsComponent } from './shared/components/rating-stars/rating-stars/rating-stars.component';
import { NotFoundComponent } from './modules/not-found/not-found/not-found.component';

import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';


registerLocaleData(localeFr, 'fr');

@NgModule({
  declarations: [
    RatingStarsComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    MatSnackBarModule,
    RouterModule.forRoot(routes),
    AppComponent,
    NavbarComponent,
    ProductFormComponent,
    CheckoutComponent,
    AdminCategoriesComponent,
    AdminUsersComponent,
    NotFoundComponent
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'fr' },
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
  ]
})
export class AppModule {}