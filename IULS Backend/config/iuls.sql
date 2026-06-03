CREATE TABLE Universities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    registrationCode VARCHAR(50) NOT NULL UNIQUE,
    logo TEXT,
    primarycolor VARCHAR(20),
    location VARCHAR(255) NOT NULL DEFAULT 'Kigali',
    isVerified BOOLEAN DEFAULT FALSE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_kigali_location CHECK (LOWER(location) = 'kigali')
);

CREATE TABLE Users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role varchar(255) NOT NULL,
    universityId INT,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    reset_token VARCHAR(255),
    reset_token_expiry BIGINT;
    FOREIGN KEY (universityId) REFERENCES Universities(id)
);

CREATE TABLE Books (
    id INT  PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    isbn VARCHAR(20),
    summary TEXT,
    coverImage TEXT,
    universityId INT NOT NULL,
    uploadedBy BIGINT NOT NULL,
    pdfUrl VARCHAR(255),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (universityId) REFERENCES Universities(id),
    FOREIGN KEY (uploadedBy) REFERENCES Users(id)
);

CREATE TABLE Reviews (
    id int PRIMARY KEY AUTO_INCREMENT,
    bookId int NOT NULL,
    userId bigint NOT NULL,
    userName VARCHAR(255),
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookId) REFERENCES Books(id),
    FOREIGN KEY (userId) REFERENCES Users(id)
);

CREATE TABLE Notices (
    id int PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    universityId INT NOT NULL,
    postedBy BIGINT NOT NULL,
    postedByName VARCHAR(255),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (universityId) REFERENCES Universities(id),
    FOREIGN KEY (postedBy) REFERENCES Users(id)
);

CREATE TABLE Downloads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    bookId INT NOT NULL,
    userId BIGINT NOT NULL,
    downloadedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookId) REFERENCES Books(id),
    FOREIGN KEY (userId) REFERENCES Users(id)
);

CREATE TABLE Permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL
);

CREATE TABLE Roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    permissions JSON,
    isSystem BOOLEAN DEFAULT FALSE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
