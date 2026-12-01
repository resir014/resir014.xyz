import linktree from '~/data/linktree.json';
import { getProjects } from '~/lib/projects';

export type LinktreeItem = {
  readonly url: string;
  readonly title: string;
  /** Shown next to the title on the home page. Falls back to the URL's host. */
  readonly handle?: string;
  readonly description?: string;
  readonly backgroundColor?: string;
  readonly textColor?: string;
  /** Leaves the item out of the rendered list without deleting it. */
  readonly hidden?: boolean;
};

/**
 * Points at a Project by its slug (`src/content/projects/<slug>.md`). It resolves to a link to the
 * Project's page, with the title and description from its frontmatter and the host of its
 * `project_url` as the handle.
 */
export type LinktreeProjectReference = {
  readonly project: string;
  readonly hidden?: boolean;
};

export type LinktreeCtaLink = {
  readonly url: string;
  readonly label: string;
};

export type LinktreeCategoryItem<Item = LinktreeItem> = {
  readonly category: string;
  readonly items: Item[];
  /** A link shown at the bottom of the category, e.g. "More". Not shown when unset. */
  readonly ctaLink?: LinktreeCtaLink;
  /** Leaves the whole category out of the rendered list without deleting it. */
  readonly hidden?: boolean;
};

const rawLinktree = linktree as unknown as Array<
  LinktreeCategoryItem<LinktreeItem | LinktreeProjectReference>
>;

/**
 * Returns the Linktree categories and items that aren't `hidden`, with Project references resolved
 * to links. A category whose items are all hidden is left out as well.
 */
export async function getLinktree(): Promise<LinktreeCategoryItem[]> {
  const projects = await getProjects();

  function resolveItem(item: LinktreeItem | LinktreeProjectReference): LinktreeItem {
    if (!('project' in item)) {
      return item;
    }

    const project = projects.find(({ slug }) => slug === item.project);
    if (!project) {
      throw new Error(`Linktree references a project that doesn't exist: "${item.project}"`);
    }

    return {
      url: `/projects/${project.slug}`,
      title: project.title,
      handle: project.project_url ? new URL(project.project_url).host : undefined,
      description: project.description,
    };
  }

  return rawLinktree
    .filter(category => !category.hidden)
    .map(category => ({
      ...category,
      items: category.items.filter(item => !item.hidden).map(resolveItem),
    }))
    .filter(category => category.items.length > 0);
}
