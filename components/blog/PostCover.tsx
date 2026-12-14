import type { CategoryKey } from '@/lib/posts';

/** Generated category cover (or the post's own image when it has one). */
export function PostCover({ category, emoji, title, image }: { category: CategoryKey; emoji: string; title: string; image?: string }) {
  if (image) {
    return (
      <div className="cv" style={{ backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' }} role="img" aria-label={title} />
    );
  }
  return (
    <div className={`cv c-${category}`} aria-hidden="true">
      <span className="ce">{emoji}</span>
      <div className="ct">{shortTitle(title)}</div>
    </div>
  );
}

/** "Comparative RAG Lab - Project Overview" -> "Comparative RAG Lab" */
export function shortTitle(title: string) {
  return title.split(/\s[-–:]\s|:\s/)[0];
}
