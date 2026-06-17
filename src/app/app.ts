import { Component, inject, signal, HostListener, OnInit, AfterViewInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { CartSidebarComponent } from './shared/components/cart-sidebar/cart-sidebar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CartSidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit {
  authService = inject(AuthService);
  cartService = inject(CartService);

  menuOpen    = signal(false);
  isScrolled  = false;
  currentYear = new Date().getFullYear();

  private revealObserver?: IntersectionObserver;

  ngOnInit(): void { this.checkScroll(); }

  ngAfterViewInit(): void {
    this.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed');
          this.revealObserver!.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    this.observeRevealElements();
  }

  private observeRevealElements(): void {
    document.querySelectorAll('.reveal:not(.revealed)').forEach(el => {
      this.revealObserver!.observe(el);
    });
  }

  @HostListener('window:scroll')
  checkScroll(): void { this.isScrolled = window.scrollY > 60; }

  toggleMenu(): void {
    this.menuOpen.update(v => !v);
    document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
  }

  closeMenu(): void {
    this.menuOpen.set(false);
    document.body.style.overflow = '';
  }

  logout(): void { this.authService.logout(); }
}
