import './CategoryChip.css';

export default function CategoryChip({ category, isActive, onClick }) {
  return (
    <button
      className={`category-chip ${isActive ? 'active' : ''}`}
      onClick={() => onClick(category.id)}
      style={{ '--chip-color': category.color }}
    >
      <span className="chip-icon">{category.icon}</span>
      <span className="chip-label">{category.name}</span>
    </button>
  );
}
