import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../config";
import "./ProductCard.css";

export default function ProductCard({ product, onAddToCart }) {
  const nav = useNavigate();

  // State cho 3D Tilt Effect
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  // Xử lý góc nghiêng 3D dựa vào vị trí con trỏ chuột
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Tính toán góc nghiêng max 10 độ
    const rX = -((y - centerY) / centerY) * 10;
    const rY = ((x - centerX) / centerX) * 10;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  const handleMouseDown = () => {
    setIsClicked(true);
  };

  const handleMouseUp = () => {
    setIsClicked(false);
  };

  // Xử lý đường dẫn ảnh
  const getImagePath = (product) => {
    const raw = product.imageUrl || product.ImageUrl || product.image || product.Image || "/images/default.jpg";
    if (typeof raw === 'string' && (raw.startsWith('http://') || raw.startsWith('https://'))) {
      return raw;
    }
    if (typeof raw === 'string' && raw.startsWith('/')) {
      const backendOrigin = API_BASE.replace(/\/api\/?$/i, '');
      return `${backendOrigin}${raw}`;
    }
    if (typeof raw === 'string' && raw.length > 0) {
      const backendOrigin = API_BASE.replace(/\/api\/?$/i, '');
      return `${backendOrigin}/images/${raw}`;
    }
    const backendOrigin = API_BASE.replace(/\/api\/?$/i, '');
    return `${backendOrigin}/images/default.jpg`;
  };

  // Phản hồi lực haptic feedback & icon swap khi thêm vào giỏ
  const handleAddToCart = (e) => {
    e.stopPropagation();
    setIsAdded(true);
    if (onAddToCart) onAddToCart(product);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const productSpec = product.shortDesc || product.unit;

  return (
    <div
      className={`product-card ${isHovered ? "hovered" : ""} ${isClicked ? "clicked" : ""}`}
      onClick={() => nav(`/product/${product.id}`)}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      style={{
        transform: isClicked
          ? "scale(0.95)"
          : isHovered
          ? `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.02)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0deg) scale(1)",
        transition: isHovered && !isClicked
          ? "transform 0.1s cubic-bezier(0.1, 0.8, 0.3, 1), box-shadow 0.25s ease"
          : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease"
      }}
    >
      {/* Vệt phản chiếu ánh sáng 3D Glare */}
      <div 
        className="card-glare"
        style={{
          opacity: isHovered ? 0.3 : 0,
          background: `radial-gradient(circle at ${(rotateY + 10) * 5}% ${(-rotateX + 10) * 5}%, rgba(255,255,255,0.8) 0%, transparent 75%)`
        }}
      />

      {/* Khung chứa ảnh sản phẩm */}
      <div className="product-image-container">
        <img
          src={getImagePath(product)}
          alt={product.name}
          onError={(e) => {
            e.target.onerror = null;
            const backendOrigin = API_BASE.replace(/\/api\/?$/i, '');
            e.target.src = `${backendOrigin}/images/default.jpg`;
          }}
        />
        
        {product.discount && (
          <div className="product-badge">-{product.discount}%</div>
        )}
        {product.stock < 10 && product.stock > 0 && (
          <div className="product-badge stock-low">Sắp hết</div>
        )}
        {product.stock === 0 && (
          <div className="product-badge out-of-stock">Hết hàng</div>
        )}
      </div>

      <div className="product-info">
        {productSpec && (
          <p className="product-spec">{productSpec}</p>
        )}
        
        <h3 className="product-name">{product.name}</h3>

        <div className="product-price-section">
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="original-price">
              {product.originalPrice.toLocaleString('vi-VN')}₫
            </span>
          )}
          <span className="product-price">
            {product.price.toLocaleString('vi-VN')}₫
          </span>
        </div>

        {/* Nút Thêm Vào Giỏ có hiệu ứng Tactile Feedback & Đổi Icon */}
        <button
          className={`btn-add-cart ${isAdded ? "success" : ""}`}
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          {product.stock === 0 ? (
            "Hết hàng"
          ) : isAdded ? (
            <>
              <span className="btn-icon">✓</span> Đã thêm!
            </>
          ) : (
            <>
              <span className="btn-icon">🛒</span> Thêm vào giỏ
            </>
          )}
        </button>
      </div>
    </div>
  );
}