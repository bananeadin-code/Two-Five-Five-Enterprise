import { DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

export function hideFromSearchEngines(): void {
  const meta = inject(Meta);
  meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  inject(DestroyRef).onDestroy(() => meta.removeTag('name="robots"'));
}
