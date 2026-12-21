import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  public L = inject(LanguageService);
  readonly nav = [
    ['/services', 'nav_services'], ['/appraisal', 'nav_all_cities'], ['/resources', 'nav_resources'], ['/about', 'nav_about'],
  ];
}
