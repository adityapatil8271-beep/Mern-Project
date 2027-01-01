-- =========================================================
-- COURSE MANAGEMENT SYSTEM
-- Complete MySQL database + dummy records
-- MySQL 8.0+
-- Based on Course Management System API Documentation
-- =========================================================

CREATE DATABASE IF NOT EXISTS course_management;
USE course_management;

-- 1. USERS: Admin and Staff
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    designation VARCHAR(100),
    role ENUM('admin','staff') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. COURSES
CREATE TABLE courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(150) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_planned_hours INT NOT NULL,
    status ENUM('upcoming','ongoing','completed') DEFAULT 'upcoming'
);

-- 3. MODULES
CREATE TABLE modules (
    module_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    description TEXT,