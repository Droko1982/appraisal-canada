import { Injectable } from '@angular/core';
import { PathLocationStrategy } from '@angular/common';

/**
 * Angular writes hrefs without a trailing slash, and GitHub Pages answers those
 * with a 301. Adding it here makes every internal link and the address bar match
 * the canonical URL, so neither crawlers nor visitors go through a redirect.
 */
@Injectable()
export class TrailingSlashStrategy extends PathLocationStrategy {
  override prepareExternalUrl(internal: string): string {
    const [, path, rest] = /^([^?#]*)(.*)$/.exec(super.prepareExternalUrl(internal))!;
    return (path.endsWith('/') ? path : path + '/') + rest;
  }
}
