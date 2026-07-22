import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule, DecimalPipe } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { CarouselModule } from 'primeng/carousel';

import { ServiceService } from '../../../../core/services/service.service';
import { Service } from '../../../../core/models/service.model';

interface Showcase {
  title: string;
  category: string;
  image: string;
  routerLink: string;
  queryParams?: Record<string, string>;
}

interface Testimonial {
  id: number;
  name: string;
  initials: string;
  service: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  featured?: boolean;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, CommonModule, DecimalPipe, ProgressSpinnerModule, CarouselModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  private serviceService = inject(ServiceService);

  // ── Services depuis l'API ─────────────────────────────────
  servicesResource = rxResource<Service[], void>({
    params: () => undefined,
    stream: () => this.serviceService.getAll()
  });

  // Top 6 services triés par note puis par ordre d'affichage
  featuredServices = computed(() => {
    const all = this.servicesResource.value() ?? [];
    return all
      .filter(s => s.isActive)
      .sort((a, b) => {
        const ratingDiff = (b.averageRating ?? 0) - (a.averageRating ?? 0);
        return ratingDiff !== 0 ? ratingDiff : a.displayOrder - b.displayOrder;
      })
      .slice(0, 6);
  });

  // ── Créations mises en avant (carousel circulaire) ───────────
  showcases: Showcase[] = [
    {
      title: 'French Fleur de Cerisier',
      category: 'Nail Art — Ongles',
      image: 'images/prestations/cherry-blossom.jpg',
      routerLink: '/prestations',
      queryParams: { categoryName: 'ongles' }
    },
    {
      title: 'French Esprit Plage',
      category: 'Nail Art — Ongles',
      image: 'images/prestations/beach-french.jpg',
      routerLink: '/prestations',
      queryParams: { categoryName: 'ongles' }
    },
    {
      title: 'Amande Lilas Étoilée',
      category: 'Nail Art — Ongles',
      image: 'images/prestations/lilac-starfish.jpg',
      routerLink: '/prestations',
      queryParams: { categoryName: 'ongles' }
    },
    {
      title: 'Menthe Marine',
      category: 'Nail Art — Ongles',
      image: 'images/prestations/mint-starfish.jpg',
      routerLink: '/prestations',
      queryParams: { categoryName: 'ongles' }
    },
    {
      title: 'Fuchsia Étoile de Mer',
      category: 'Nail Art — Ongles',
      image: 'images/prestations/pink-starfish.jpg',
      routerLink: '/prestations',
      queryParams: { categoryName: 'ongles' }
    }
  ];

  // Responsive : nombre de vignettes visibles selon la largeur d'écran
  carouselResponsiveOptions = [
    { breakpoint: '1200px', numVisible: 3, numScroll: 1 },
    { breakpoint: '992px',  numVisible: 2, numScroll: 1 },
    { breakpoint: '640px',  numVisible: 1, numScroll: 1 }
  ];

  // ── Avis clients (statiques — affichés en attendant une API publique) ──
  testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Sophie M.',
      initials: 'SM',
      service: 'Extension de cils — Volume Russe',
      rating: 5,
      comment: 'Résultat absolument parfait ! Mes cils sont magnifiques et tiennent depuis plus de 3 semaines. Technique impeccable et accueil chaleureux. Je recommande les yeux fermés !',
      date: 'Mars 2026',
      verified: true,
      featured: true
    },
    {
      id: 2,
      name: 'Laura B.',
      initials: 'LB',
      service: 'Pose gel — Manucure complète',
      rating: 5,
      comment: 'J\'adore mes ongles ! Accueil au top, esthéticienne très professionnelle. Le résultat dépasse largement mes attentes. Une vraie artiste !',
      date: 'Février 2026',
      verified: true
    },
    {
      id: 3,
      name: 'Camille D.',
      initials: 'CD',
      service: 'Rehaussement de cils',
      rating: 5,
      comment: 'Première fois que je fais un rehaussement et j\'en suis ravie. Regard ouvert et naturel, dosage parfait. Je reviendrai sans hésiter !',
      date: 'Janvier 2026',
      verified: true
    },
    {
      id: 4,
      name: 'Emma K.',
      initials: 'EK',
      service: 'Vernis semi-permanent',
      rating: 5,
      comment: 'Tenue impeccable pendant 3 semaines sans ébréchure. Choix de couleurs varié et pose très soignée. Très satisfaite !',
      date: 'Mars 2026',
      verified: false
    },
    {
      id: 5,
      name: 'Julie R.',
      initials: 'JR',
      service: 'Extension de cils — Classique',
      rating: 5,
      comment: 'Une professionnelle qui maîtrise parfaitement son art. Mes cils sont naturels et magnifiques. L\'ambiance du salon est très agréable.',
      date: 'Février 2026',
      verified: true
    },
    {
      id: 6,
      name: 'Inès T.',
      initials: 'IT',
      service: 'Pédicure complète',
      rating: 5,
      comment: 'Service de qualité, attention aux détails et résultat impeccable. Je suis cliente fidèle depuis plus d\'un an et je ne suis jamais déçue !',
      date: 'Janvier 2026',
      verified: true
    }
  ];
}
