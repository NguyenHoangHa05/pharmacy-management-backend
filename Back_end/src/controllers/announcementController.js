const db = require('../../db_config');
const fallbackAnnouncements = [
  {
    id: 1,
    title: 'Chào mừng đến hiệu thuốc trực tuyến',
    date: new Date().toISOString(),
    url: 'http://localhost:5173/shop'
  },
  {
    id: 2,
    title: 'Khuyến mại đặc biệt tuần này: Giảm 20% cho Vitamin C',
    date: new Date(Date.now() - 86400000).toISOString(),
    url: 'http://localhost:5173/product/2'
  }
];

/**
 * @swagger
 * /api/announcements:
 *   get:
 *     summary: Lấy danh sách thông báo
 *     tags: [Announcements]
 *     responses:
 *       200:
 *         description: Danh sách thông báo
 */
const getAnnouncements = async (req, res) => {
  try {
    const query = `
      SELECT "Id", "Title", "Content", "CreatedAt" 
      FROM "Announcements" 
      WHERE "IsActive" = true 
      ORDER BY "CreatedAt" DESC 
      LIMIT 20
    `;

    const result = await db.query(query);
    if (!result.rows || result.rows.length === 0) {
      return res.json(fallbackAnnouncements);
    }

    const rows = result.rows.map(r => ({
      id: r.Id,
      title: r.Title,
      url: null,
      date: r.CreatedAt
    }));

    return res.json(rows);
  } catch (error) {
    console.warn('⚠️ Lỗi getAnnouncements, sử dụng fallback:', error.message);
    return res.json(fallbackAnnouncements);
  }
};

module.exports = {
  getAnnouncements
};
