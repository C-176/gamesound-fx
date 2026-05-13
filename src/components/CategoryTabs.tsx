import type { Category } from '../data/sounds';

interface CategoryTabsProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
  shortcuts: Record<string, string>;
}

function CategoryTabs({ categories, activeCategory, onCategoryChange, shortcuts }: CategoryTabsProps) {
  return (
    <div className="category-tabs">
      {categories.map(category => (
        <button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          className={`category-tab ${activeCategory === category.id ? 'active' : ''}`}
        >
          <span>{category.icon}</span>
          <span>{category.name}</span>
          {category.id === 'favorite' && Object.keys(shortcuts).length > 0 && (
            <span className="shortcut-badge">{Object.keys(shortcuts).length}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export default CategoryTabs;
