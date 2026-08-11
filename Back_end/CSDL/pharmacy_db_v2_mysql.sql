-- ================================================================
-- PHARMACY MANAGEMENT SYSTEM DATABASE SCHEMA & SEED DATA (MySQL / XAMPP phpMyAdmin)
-- Engine: MySQL / MariaDB
-- ================================================================

CREATE DATABASE IF NOT EXISTS `pharmacy_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pharmacy_db`;

-- 1. TẠO CÁC BẢNG (TABLES)

-- Bảng Người Dùng (Users)
CREATE TABLE IF NOT EXISTS `Users` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `Username` VARCHAR(100) NOT NULL UNIQUE,
    `Password` VARCHAR(255) NOT NULL,
    `Fullname` VARCHAR(150),
    `Email` VARCHAR(150) NOT NULL UNIQUE,
    `Phone` VARCHAR(20),
    `Address` TEXT,
    `Role` VARCHAR(50) DEFAULT 'customer',
    `Avatar` TEXT,
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Sản Phẩm (Products)
CREATE TABLE IF NOT EXISTS `Products` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `Name` VARCHAR(255) NOT NULL,
    `Slug` VARCHAR(255) UNIQUE,
    `ShortDesc` TEXT,
    `Description` TEXT,
    `Category` VARCHAR(100),
    `Brand` VARCHAR(100),
    `Image` TEXT,
    `ImageURL` TEXT,
    `Price` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `Stock` INT NOT NULL DEFAULT 0,
    `IsActive` TINYINT(1) DEFAULT 1,
    `Ingredients` TEXT,
    `Usage` TEXT,
    `Contraindications` TEXT,
    `Manufacturer` VARCHAR(150),
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Giỏ Hàng (CartItems)
CREATE TABLE IF NOT EXISTS `CartItems` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `UserId` INT NOT NULL,
    `ProductId` INT NOT NULL,
    `Qty` INT NOT NULL DEFAULT 1,
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`UserId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`ProductId`) REFERENCES `Products`(`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Đơn Hàng (Orders)
CREATE TABLE IF NOT EXISTS `Orders` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `Code` VARCHAR(50) UNIQUE,
    `UserId` INT NOT NULL,
    `Total` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `Address` TEXT NOT NULL,
    `Phone` VARCHAR(20) NOT NULL,
    `Note` TEXT,
    `PaymentMethod` VARCHAR(50) DEFAULT 'COD',
    `Status` VARCHAR(50) DEFAULT 'pending',
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`UserId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Người Nhận (OrderRecipients)
CREATE TABLE IF NOT EXISTS `OrderRecipients` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `OrderId` INT NOT NULL,
    `FullName` VARCHAR(150),
    `Email` VARCHAR(150),
    `Phone` VARCHAR(20),
    `Address` TEXT,
    `City` VARCHAR(100),
    `District` VARCHAR(100),
    `Ward` VARCHAR(100),
    FOREIGN KEY (`OrderId`) REFERENCES `Orders`(`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Chi Tiết Đơn Hàng (OrderItems)
CREATE TABLE IF NOT EXISTS `OrderItems` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `OrderId` INT NOT NULL,
    `ProductId` INT NOT NULL,
    `ProductName` VARCHAR(255),
    `ProductImage` TEXT,
    `Qty` INT NOT NULL DEFAULT 1,
    `Price` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    FOREIGN KEY (`OrderId`) REFERENCES `Orders`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`ProductId`) REFERENCES `Products`(`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Tra Cứu Bệnh (Diseases)
CREATE TABLE IF NOT EXISTS `Diseases` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `Name` VARCHAR(255) NOT NULL,
    `Slug` VARCHAR(255) UNIQUE,
    `Overview` TEXT,
    `Symptoms` TEXT,
    `Category` VARCHAR(100),
    `ImageUrl` TEXT,
    `Content` TEXT,
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Thông Báo (Announcements)
CREATE TABLE IF NOT EXISTS `Announcements` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `Title` VARCHAR(255) NOT NULL,
    `Content` TEXT NOT NULL,
    `Type` VARCHAR(50) DEFAULT 'info',
    `IsActive` TINYINT(1) DEFAULT 1,
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Bình Luận (Comments)
CREATE TABLE IF NOT EXISTS `Comments` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `UserId` INT NOT NULL,
    `ProductId` INT NOT NULL,
    `ParentId` INT NULL,
    `Rating` INT DEFAULT 5,
    `Content` TEXT NOT NULL,
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`UserId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`ProductId`) REFERENCES `Products`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`ParentId`) REFERENCES `Comments`(`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Chat (ChatThreads)
CREATE TABLE IF NOT EXISTS `ChatThreads` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `UserId` INT NOT NULL,
    `Subject` VARCHAR(255) DEFAULT 'Tư vấn sức khỏe',
    `Status` VARCHAR(50) DEFAULT 'active',
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`UserId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bảng Tin Nhắn Chat (ChatMessages)
CREATE TABLE IF NOT EXISTS `ChatMessages` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `ThreadId` INT NOT NULL,
    `SenderId` INT NOT NULL,
    `SenderRole` VARCHAR(50) NOT NULL,
    `Content` TEXT NOT NULL,
    `ProductSuggestionId` INT NULL,
    `CreatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`ThreadId`) REFERENCES `ChatThreads`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`SenderId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`ProductSuggestionId`) REFERENCES `Products`(`Id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. DỮ LIỆU MẪU (SEED DATA)
INSERT IGNORE INTO `Users` (`Id`, `Username`, `Password`, `Fullname`, `Email`, `Phone`, `Address`, `Role`) VALUES
(1, 'admin', '$2a$10$n8TtmyS0UsknbDSQA/VeAeOMg70vRmdxMm8fLSUhfKMQxyL1MY9r2', 'Quản Trị Viên', 'admin@pharmacy.com', '0901234567', 'Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội', 'admin'),
(2, 'duocsi', '$2a$10$n8TtmyS0UsknbDSQA/VeAeOMg70vRmdxMm8fLSUhfKMQxyL1MY9r2', 'Dược Sĩ Nguyễn Văn A', 'duocsi@pharmacy.com', '0912345678', 'Số 10 Nguyễn Trãi, Thanh Xuân, Hà Nội', 'pharmacist'),
(3, 'khachhang', '$2a$10$n8TtmyS0UsknbDSQA/VeAeOMg70vRmdxMm8fLSUhfKMQxyL1MY9r2', 'Lê Thị B', 'khachhang@gmail.com', '0987654321', '123 Lê Lợi, Quận 1, TP Hồ Chí Minh', 'customer');

INSERT IGNORE INTO `Products` (`Id`, `Name`, `Slug`, `ShortDesc`, `Description`, `Category`, `Brand`, `Image`, `ImageURL`, `Price`, `Stock`, `IsActive`, `Ingredients`, `Usage`, `Contraindications`, `Manufacturer`) VALUES
(1, 'Panadol Extra Đỏ (Hộp 15 vỉ x 12 viên)', 'panadol-extra-do', 'Giảm đau nhanh chóng, hạ sốt hiệu quả', 'Panadol Extra chứa paracetamol và caffeine giúp giảm đau mạnh hơn paracetamol thông thường.', 'thuoc', 'GSK', 'panadol.jpg', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500', 195000, 100, 1, 'Paracetamol 500mg, Caffeine 65mg', 'Uống 1-2 viên mỗi 4-6 giờ khi cần thiết.', 'Mẫn cảm với Paracetamol hoặc Caffeine.', 'GlaxoSmithKline'),
(2, 'Efferalgan 500mg Sủi (Tuýp 16 viên)', 'efferalgan-500mg-sui', 'Thuốc viên sủi giảm đau, hạ sốt tác dụng nhanh', 'Efferalgan 500mg dạng viên sủi hòa tan nhanh trong nước, dễ uống và hấp thu nhanh.', 'thuoc', 'UPSA', 'efferalgan.jpg', 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500', 48000, 150, 1, 'Paracetamol 500mg', 'Hòa tan 1 viên trong ly nước lọc, uống sau khi tan hết.', 'Suy gan nặng, dị ứng với paracetamol.', 'UPSA SAS (Pháp)'),
(3, 'Berberin 50mg (Lọ 100 viên)', 'berberin-50mg', 'Điều trị tiêu chảy, rối loạn tiêu hóa', 'Berberin thảo dược truyền thống hỗ trợ tiêu diệt vi khuẩn đường ruột, cầm tiêu chảy an toàn.', 'thuoc', 'Mekophar', 'berberin.jpg', 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500', 25000, 200, 1, 'Berberin clorid 50mg', 'Người lớn: 2-4 viên/lần, ngày 2 lần.', 'Phụ nữ mang thai không được dùng.', 'Mekophar'),
(4, 'Vitamin C Dạng Sủi DHC 1000mg', 'vitamin-c-dhc-1000mg', 'Tăng cường sức đề kháng, làm đẹp da', 'Bổ sung Vitamin C liều cao giúp tăng khả năng miễn dịch, bảo vệ cơ thể khỏi cảm cúm.', 'vitamin', 'DHC', 'vitaminc.jpg', 'https://images.unsplash.com/photo-1577401239170-897942555fb3?w=500', 120000, 80, 1, 'Vitamin C 1000mg, Vitamin B2', 'Uống 2 viên/ngày sau bữa ăn sáng.', 'Người có tiền sử sỏi thận oxalate.', 'DHC Nhật Bản'),
(5, 'Khẩu Trang Kháng Khuẩn 4 Lớp Y Tế (Hộp 50 cái)', 'khau-trang-y-te-4-lop', 'Lọc bụi mịn, kháng khuẩn đạt chuẩn ISO', 'Khẩu trang y tế 4 lớp dày dặn, quai đeo co giãn không đau tai.', 'cham-soc', 'Pharmacity', 'khautrang.jpg', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=500', 35000, 500, 1, 'Vải không dệt, màng lọc kháng khuẩn Meltblown', 'Đeo che kín mũi miệng, dùng 1 lần.', 'Không dùng lại nhiều lần.', 'Pharmacity'),
(6, 'Máy Đo Huyết Áp Bắp Tay Omron HEM-7120', 'may-do-huyet-ap-omron-hem-7120', 'Đo huyết áp chính xác, cảnh báo nhịp tim bất thường', 'Thiết bị y tế theo dõi sức khỏe gia đình nhập khẩu từ Nhật Bản.', 'thiet-bi', 'Omron', 'omron.jpg', 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=500', 890000, 30, 1, 'Linh kiện điện tử y tế', 'Đeo vòng bít vào bắp tay và bấm nút Start.', 'Đọc kỹ hướng dẫn sử dụng kèm theo.', 'Omron Japan');

INSERT IGNORE INTO `Diseases` (`Id`, `Name`, `Slug`, `Overview`, `Symptoms`, `Category`, `ImageUrl`, `Content`) VALUES
(1, 'Bệnh Cảm Cúm (Flu)', 'benh-cam-cum', 'Bệnh truyền nhiễm đường hô hấp do virus Influenza gây ra.', 'Sốt cao, đau đầu, ớn lạnh, đau mỏi cơ bắp, ho khan, chảy nước mũi.', 'Hô hấp', 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=500', 'Cảm cúm là bệnh thường gặp vào mùa đông xuân. Người bệnh cần nghỉ ngơi, uống nhiều nước, sử dụng paracetamol hạ sốt và bổ sung Vitamin C.'),
(2, 'Viêm Dạ Dày Cấp Tính', 'viem-da-day-cap-tinh', 'Tình trạng viêm niêm mạc dạ dày xuất hiện đột ngột.', 'Đau vùng thượng vị, ợ chua, buồn nôn, chướng bụng sau khi ăn.', 'Tiêu hóa', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500', 'Cần tránh ăn đồ cay nóng, bia rượu. Sử dụng thuốc trung hòa acid dạ dày và men tiêu hóa theo chỉ định.');

INSERT IGNORE INTO `Announcements` (`Id`, `Title`, `Content`, `Type`, `IsActive`) VALUES
(1, 'Chào mừng bạn đến với Nhà Thuốc Trực Tuyến!', 'Hệ thống hỗ trợ đặt thuốc online, tư vấn sức khỏe miễn phí 24/7 và giao hàng tận nơi.', 'info', 1);

INSERT IGNORE INTO `Orders` (`Id`, `Code`, `UserId`, `Total`, `Address`, `Phone`, `Note`, `PaymentMethod`, `Status`) VALUES
(1, 'ORD-8888', 3, 225000, '123 Lê Lợi, Quận 1, TP Hồ Chí Minh', '0987654321', 'Giao giờ hành chính', 'COD', 'confirmed');

INSERT IGNORE INTO `OrderItems` (`Id`, `OrderId`, `ProductId`, `ProductName`, `ProductImage`, `Qty`, `Price`) VALUES
(1, 1, 1, 'Panadol Extra Đỏ (Hộp 15 vỉ x 12 viên)', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500', 1, 195000);
