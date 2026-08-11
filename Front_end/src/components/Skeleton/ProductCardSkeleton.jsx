import "./ProductCardSkeleton.css";

export default function ProductCardSkeleton() {
  return (
    <div className="product-card-skeleton">
      <div className="skeleton-image" />
      <div className="skeleton-info">
        <div className="skeleton-line short" />
        <div className="skeleton-line title" />
        <div className="skeleton-line title half" />
        <div className="skeleton-price" />
        <div className="skeleton-button" />
      </div>
    </div>
  );
}
