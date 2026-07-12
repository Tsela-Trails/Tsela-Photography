import { NgOptimizedImage } from '@angular/common';
import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EmailService } from './services/email.service';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, NgOptimizedImage, MatIconModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private fb = inject(FormBuilder);
  private emailService = inject(EmailService);

  // State Signals
  isScrolled = signal<boolean>(false);
  activeSection = signal<string>('home');
  showCat = signal<boolean>(false);
  activeProjectId = signal<number | undefined>(undefined);
  isMobileMenuOpen = signal<boolean>(false);
  formStatus = signal<'idle' | 'submitting' | 'success' | 'fail'>('idle');

  // Computed Classes for template styling
  navClasses = computed(() =>
    this.isScrolled()
      ? 'fixed top-0 w-full z-50 transition-all duration-500 border-b-[0.5px] pt-5 bg-[#0e0c09]/70 backdrop-blur-md border-[#c9a84c]/30 py-2 h-[80px]'
      : 'fixed top-0 w-full z-50 transition-all duration-500 border-b-[0.5px] pt-5 border-transparent py-4 h-[80px]',
  );

  drawerClasses = computed(() =>
    this.isMobileMenuOpen()
      ? 'fixed inset-0 z-40 bg-[#0e0c09]/95 backdrop-blur-xl transition-all duration-500 flex flex-col items-center justify-center gap-8 opacity-100 pointer-events-auto'
      : 'fixed inset-0 z-40 bg-[#0e0c09]/95 backdrop-blur-xl transition-all duration-500 flex flex-col items-center justify-center gap-8 opacity-0 pointer-events-none',
  );

  hamburgerLine1 = computed(() =>
    this.isMobileMenuOpen()
      ? 'w-6 h-[1px] bg-current mb-1.5 transition-transform duration-300 rotate-45 translate-y-2'
      : 'w-6 h-[1px] bg-current mb-1.5 transition-transform duration-300',
  );

  hamburgerLine2 = computed(() =>
    this.isMobileMenuOpen()
      ? 'w-6 h-[1px] bg-current transition-opacity duration-300 opacity-0'
      : 'w-6 h-[1px] bg-current transition-opacity duration-300 opacity-100',
  );

  hamburgerLine3 = computed(() =>
    this.isMobileMenuOpen()
      ? 'w-6 h-[1px] bg-current mt-1.5 transition-transform duration-300 -rotate-45 -translate-y-1.5'
      : 'w-6 h-[1px] bg-current mt-1.5 transition-transform duration-300',
  );

  // Navigation Config
  navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'works', label: 'Portfolio' },
    { id: 'contact', label: 'Contact' },
  ];

  //
  projects = [
    {
      id: 1,
      title: 'Auravie',
      category: 'Portrait',
      image: 'wedding.jpg',
      tall: false,
    },
    {
      id: 2,
      title: 'Ikujo',
      category: 'Couple',
      image: 'couple.jpg',
      tall: true,
    },
    {
      id: 3,
      title: 'Maraki',
      category: 'Event',
      image: 'event.jpg',
      tall: false,
    },
    {
      id: 4,
      title: 'Solivagant',
      category: 'Travel',
      image: 'travel.jpg',
      tall: true,
    },
    {
      id: 5,
      title: 'Nexalune',
      category: 'Engagement',
      image: 'engagement.jpg',
      tall: true,
    },
    {
      id: 6,
      title: 'Entelechy',
      category: 'Brand',
      image: 'brand.jpg',
      tall: false,
    },
  ];

  // Signal Form Setup
  contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(50)]],
    message: ['', [Validators.required, Validators.maxLength(300)]],
  });

  // Handle Global Scroll for Header styling & simple Spy Logic
  @HostListener('window:scroll')
  onWindowScroll() {
    const yOffset = window.scrollY;

    // Header background state
    if (yOffset > 50 && !this.isScrolled()) {
      this.isScrolled.set(true);
    } else if (yOffset <= 50 && this.isScrolled()) {
      this.isScrolled.set(false);
    }

    // Scroll Spy Logic
    const sections = ['home', 'about', 'works', 'contact'];
    let current = 'home';

    for (const section of sections) {
      const element = document.getElementById(section);
      if (element) {
        const rect = element.getBoundingClientRect();
        // If the top of the section is near the top of the viewport
        if (rect.top <= 200) {
          current = section;
        }
      }
    }

    if (this.activeSection() !== current) {
      this.activeSection.set(current);
    }
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu() {
    this.isMobileMenuOpen.set(false);
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.formStatus.set('submitting');

    const name = this.contactForm.controls['name'].value;
    const email = this.contactForm.controls['email'].value;
    const message = this.contactForm.controls['message'].value;
    this.emailService.sendEmail(name, email, message).then((response) => {
      if (response.success) {
        this.formStatus.set('success');
        this.contactForm.reset();
        setTimeout(() => {
          this.formStatus.set('idle');
        }, 10000);
      } else {
        this.formStatus.set('fail');
      }
    });
  }

  resetForm() {
    this.formStatus.set('idle');
  }
}
