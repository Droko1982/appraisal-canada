import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { PROVINCE_LINKS } from '../../data/generated/slugs';
import { MAILING_ADDRESS } from '../../data/business';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  public L = inject(LanguageService);

  // Business line (Ontario / GTA — 905).
  readonly phoneDisplay = '+1 (905) 367-6998';
  readonly phoneTel = '+19053676998';
  readonly email = 'info@appraisalcanada.ca';
  readonly address = MAILING_ADDRESS.trim();
  readonly year = new Date().getFullYear();
  readonly provinces = PROVINCE_LINKS;
  readonly company = [
    ['/services', 'foot_services'], ['/appraisal', 'nav_all_cities'], ['/resources', 'nav_resources'],
    ['/about', 'nav_about'], ['/appraisers', 'nav_appraisers'], ['/contact', 'nav_contact'],
  ];
}
