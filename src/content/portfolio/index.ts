import { site } from '../../config/site';
import { projects } from './projects';
import type { Project } from './types';
export type { Project, Media, Localized, Sector } from './types';
export { projects };

/** Projects a visitor may see. Drafts only appear in development preview builds. */
export function visibleProjects(): Project[] {
  return projects.filter((p) => p.status === 'published' || site.portfolioPreview);
}
export const publishedProjects = () => projects.filter((p) => p.status === 'published');
export function findProject(slug: string | undefined): Project | undefined {
  return visibleProjects().find((p) => p.slug === slug);
}
