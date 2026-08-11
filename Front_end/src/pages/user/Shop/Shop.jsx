import { useState, useEffect } from "react"; 
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../../../components/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../../components/Skeleton/ProductCardSkeleton.jsx";
import SearchBar from "../../../components/SearchBar/SearchBar.jsx";
import { fetchProducts, addToCart } from "../../../api";
import "./Shop.css";

// Import ảnh voucher
import voucher1 from "../../../assets/voucher1.jpg";
import voucher2 from "../../../assets/voucher2.jpg";
import voucher3 from "../../../assets/voucher3.jpg";
import voucher4 from "../../../assets/voucher4.jpg";
import voucher5 from "../../../assets/voucher5.jpg";
import voucher6 from "../../../assets/voucher6.jpg";

// CATEGORIES
const CATEGORIES = [
  { 
    id: 1, 
    name: "Thuốc Điều Trị & Hạ Sốt", 
    icon: "💊", 
    key: "thuoc",
    desc: "Các loại thuốc kê đơn & không kê đơn đặc trị, giảm đau, hạ sốt, cảm cúm, tiêu hóa"
  },
  { 
    id: 2, 
    name: "Vitamin & Thực Phẩm Chức Năng", 
    icon: "🌿", 
    key: "vitamin",
    desc: "Bổ sung vi chất, Omega-3, Canxi, Collagen và tăng cường sức đề kháng cho cơ thể"
  },
  { 
    id: 3, 
    name: "Chăm Sóc Sức Khỏe & Vệ Sinh", 
    icon: "🧴", 
    key: "cham-soc",
    desc: "Khẩu trang y tế, nước súc miệng, xịt mũi, kem chống nắng & gel rửa tay kháng khuẩn"
  },
  { 
    id: 4, 
    name: "Thiết Bị Y Tế & Máy Đo Sức Khỏe", 
    icon: "🩺", 
    key: "thiet-bi",
    desc: "Máy đo huyết áp, máy đo đường huyết, nhiệt kế hồng ngoại & máy xông mũi họng"
  },
];

// NHÓM CHỨC NĂNG SỨC KHỎE NHANH
const HEALTH_FUNCTIONS = [
  { name: "Hạ sốt & Cảm cúm", keyword: "Panadol", icon: "🌡️" },
  { name: "Tiêu hóa & Dạ dày", keyword: "Berberin", icon: "🧪" },
  { name: "Bổ mắt & Trí não", keyword: "Omega", icon: "👁️" },
  { name: "Xương khớp & Canxi", keyword: "Canxi", icon: "🦴" },
  { name: "Đo Huyết áp & Nhiệt độ", keyword: "Omron", icon: "🩺" },
  { name: "Kháng khuẩn & Khẩu trang", keyword: "Khẩu trang", icon: "😷" }
];

const banners = [voucher1, voucher2, voucher3, voucher4, voucher5, voucher6];

export default function Shop() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchParams] = useSearchParams(); 

  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const slidesPerView = 2;
  const maxSlidePage = Math.ceil(banners.length / slidesPerView) - 1; 

  const nextSlide = () => {
    setCurrentSlide(s => (s === maxSlidePage ? 0 : s + 1));
  };
  const prevSlide = () => {
    setCurrentSlide(s => (s === 0 ? maxSlidePage : s - 1));
  };

  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 40) {
      nextSlide();
    } else if (distance < -40) {
      prevSlide();
    }
    setTouchStart(0);
    setTouchEnd(0);
  };

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide(s => (s === maxSlidePage ? 0 : s + 1));
    }, 4000);
    
    return () => clearInterval(slideInterval); 
  }, [maxSlidePage]); 

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      const foundCategory = CATEGORIES.find(cat => cat.key === categoryParam);
      if (foundCategory) {
        setSelectedCategory(foundCategory.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [searchParams]);

  // Fetch products từ API
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const params = { limit: 100 };
        if (selectedCategory) {
          const category = CATEGORIES.find(c => c.id === selectedCategory);
          if (category) params.category = category.key;
        }
        if (searchTerm) params.search = searchTerm;
        const data = await fetchProducts(params);
        setProducts(data.products || []);
        setError(null);
      } catch (err) {
        console.error("Error loading products:", err);
        setError("Không thể tải sản phẩm. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [selectedCategory, searchTerm]);

  const mapCategoryToId = (category) => {
    const categoryMap = {
      "thuoc": 1,
      "vitamin": 2,
      "cham-soc": 3,
      "thiet-bi": 4
    };
    return categoryMap[category] || 1;
  };

  const transformedProducts = products.map(p => {
    const imagePath = p.imageUrl || p.ImageUrl || p.image || "/images/default.jpg";
    return {
      id: p.id || p.Id,
      name: p.name || p.Name,
      price: parseFloat(p.price || p.Price || 0),
      category: p.category || p.Category,
      categoryId: mapCategoryToId(p.category || p.Category),
      stock: p.stock || p.Stock || 0,
      image: imagePath,
      imageUrl: imagePath,
      description: p.shortDesc || p.ShortDesc || p.description || ''
    };
  });

  const groupedProducts = CATEGORIES.map(cat => {
    const categoryProducts = transformedProducts.filter(
      p => p.categoryId === cat.id
    );
    return {
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      desc: cat.desc,
      products: selectedCategory === cat.id ? categoryProducts : categoryProducts.slice(0, 10),
      totalProducts: categoryProducts.length
    };
  }).filter(group => group.products.length > 0);

  const handleAddToCart = async (product) => {
    try {
      await addToCart(product.id, 1);
      window.dispatchEvent(new Event('cart:updated'));
      const btn = document.getElementById('cart-icon-button');
      if (btn) {
        btn.classList.remove('pulse-cart');
        void btn.offsetHeight;
        btn.classList.add('pulse-cart');
        setTimeout(() => btn.classList.remove('pulse-cart'), 650);
      }
    } catch (err) {
      console.error('addToCart failed:', err);
    }
  };

  return (
    <div className="shop-container">
      {/* HERO SECTION CHUẨN THỦY TINH & PHÂN TỬ 3D GIỐNG HÌNH MẪU */}
      <div className="shop-hero-card">
        {/* Phân tử 3D trang trí nền bên trái và bên phải */}
        <div className="molecule-decoration left-1" />
        <div className="molecule-decoration left-2" />
        <div className="molecule-decoration right-1" />
        {/* Quả cầu DNA 3D kích thước vừa ở chính giữa ẩn đằng sau các chữ, tự động xoay tròn */}
        <div className="center-dna-orb">
          <svg viewBox="0 0 200 200" className="dna-spin-svg">
            <defs>
              <linearGradient id="dnaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00a859" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#00c16e" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r="92" fill="none" stroke="url(#dnaGrad)" strokeWidth="3" strokeDasharray="14 7" opacity="0.75" />
            <circle cx="100" cy="100" r="74" fill="none" stroke="#00a859" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.65" />
            <circle cx="100" cy="100" r="56" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 7" opacity="0.55" />
            {/* Cặp xoắn DNA kép */}
            <path d="M 50 100 Q 100 40 150 100 T 50 100" fill="none" stroke="url(#dnaGrad)" strokeWidth="4.5" />
            <path d="M 50 100 Q 100 160 150 100 T 50 100" fill="none" stroke="#38bdf8" strokeWidth="4.5" />
            {/* Các nốt liên kết phân tử */}
            <circle cx="100" cy="100" r="15" fill="#00a859" opacity="0.85" />
            <text x="100" y="106" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="bold">✚</text>
          </svg>
        </div>

        <div className="shop-hero-title-box">
          <h1 className="shop-title">Cửa Hàng Dược Phẩm Chính Hãng</h1>
          <p className="shop-subtitle">
            Phân loại sản phẩm chuyên sâu theo Chuyên mục & Chức năng sức khỏe | 100% Chính hãng
          </p>
        </div>

        {/* THANH TÌM KIẾM VIÊN THUỐC NỔI TRUNG TÂM */}
        <div className="search-section">
          <SearchBar
            onSearch={setSearchTerm}
            placeholder="Tìm kiếm theo tên thuốc, hoạt chất (Paracetamol, Berberin, Omega)..."
          />
        </div>
      </div>

      {/* KHUNG POPUP BANNER 3D CHỦ ĐỀ NHÀ THUỐC CAO CẤP (PHARMACY 3D SHOWCASE) */}
      <div className="pharmacy-3d-showcase">
        {/* Cột đèn LED y tế kim loại 2 bên */}
        <div className="medical-led-pillar left" />
        <div className="medical-led-pillar right" />

        {/* Thanh tiêu đề tủ thuốc thông minh 3D */}
        <div className="showcase-header-bar">
          <div className="medical-status-badge">
            <span className="live-led-dot" />
            <span className="badge-text">🛡️ TRẠM ƯU ĐÃI NHÀ THUỐC TỰ ĐỘNG — DƯỢC PHẨM ĐẠT CHUẨN GMP</span>
          </div>
          <div className="medical-cross-symbol">✚ PHARMACY DISPENSER</div>
        </div>

        <div className="banner-carousel-container">
          <div 
            className="banner-carousel"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="carousel-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              {banners.map((banner, index) => (
                <div className="carousel-slide" key={index}>
                  <Link to="/event">
                    <img src={banner} alt={`Banner ${index + 1}`} />
                  </Link>
                </div>
              ))}
            </div>
            <button className="carousel-btn prev" onClick={prevSlide}>&#10094;</button>
            <button className="carousel-btn next" onClick={nextSlide}>&#10095;</button>

            <div className="carousel-dots">
              {Array.from({ length: maxSlidePage + 1 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`dot ${currentSlide === idx ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(idx)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Viên thuốc 3D Pill Capsule nổi bồng bềnh */}
        <div className="pharmacy-floating-pill capsule-red-white" />
        <div className="pharmacy-floating-pill capsule-green-gold" />

        {/* Quả cầu DNA Y khoa 3D phát sáng góc phải */}
        <div className="medical-dna-orb">
          <svg viewBox="0 0 100 100" className="dna-svg">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#00a859" strokeWidth="3" opacity="0.4" />
            <circle cx="50" cy="50" r="32" fill="none" stroke="#00ff87" strokeWidth="2" strokeDasharray="6 4" />
            <text x="50" y="60" textAnchor="middle" fill="#00ff87" fontSize="32" fontWeight="bold">✚</text>
          </svg>
        </div>
      </div>
      
      {/* MARQUEE HIỆU ỨNG TỰ ĐỘNG CHẠY CHỮ */}
      <div className="marquee-section">
        <div className="marquee-content">
          <span>🎉 Ưu đãi nhà thuốc: Sản phẩm phân loại rõ ràng, tư vấn Dược sĩ 24/7</span>
          <span>🌟 Thành viên mới được tặng mã giảm giá 50% lần đầu đặt mua</span>
          <span>🔥 Miễn phí giao hàng toàn quốc cho đơn hàng từ 300.000đ</span>
          <span>💊 Cam kết 100% Thuốc chính hãng có chứng nhận Bộ Y Tế</span>
        </div>
      </div>
      
      {/* Products Section - Hiển thị theo từng Chuyên mục */}
      <div className="products-section">
        {loading ? (
          /* SKELETON LOADING PLACEHOLDERS CHUẨN CAO CẤP */
          <div className="skeleton-grid-container">
            {[1, 2, 3].map(catIdx => (
              <div key={catIdx} className="category-section">
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#e2e8f0' }} />
                  <div style={{ width: '220px', height: '20px', borderRadius: '6px', background: '#e2e8f0' }} />
                </div>
                <div className="products-grid scrollable-grid">
                  {[1, 2, 3, 4, 5, 6].map(idx => (
                    <ProductCardSkeleton key={idx} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="error-message">
            <p>{error}</p>
          </div>
        ) : groupedProducts.length === 0 ? (
          <div className="no-products">
            <p>Không tìm thấy sản phẩm nào phù hợp với tìm kiếm của bạn.</p>
            {selectedCategory && (
              <button 
                style={{ marginTop: '12px', padding: '8px 16px', background: '#00a859', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                onClick={() => { setSelectedCategory(null); setSearchTerm(""); }}
              >
                Xem tất cả sản phẩm
              </button>
            )}
          </div>
        ) : (
          groupedProducts.map(group => (
            <div key={group.id} className="category-section">
              <div className="section-header">
                <div>
                  <h2 className="section-title">
                    <span style={{ fontSize: '24px', marginRight: '8px' }}>{group.icon}</span>
                    {group.name}
                    <span className="product-count">({group.totalProducts} sản phẩm)</span>
                  </h2>
                  <p style={{ margin: '4px 0 0 32px', fontSize: '13px', color: '#666' }}>{group.desc}</p>
                </div>

                {!selectedCategory && group.totalProducts > 6 && (
                  <button
                    className="view-more"
                    onClick={() => setSelectedCategory(group.id)}
                  >
                    Xem tất cả ({group.totalProducts}) →
                  </button>
                )}
                {selectedCategory === group.id && (
                  <button
                    className="view-more"
                    onClick={() => setSelectedCategory(null)}
                  >
                    ← Tất cả chuyên mục
                  </button>
                )}
              </div>

              <div className={`products-grid ${!selectedCategory ? 'scrollable-grid' : ''}`}>
                {group.products.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}