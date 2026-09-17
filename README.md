# Apex DAMS — Enterprise Document Access Management System

[![PHP Version](https://img.shields.io/badge/PHP-8.2%2B%20%2F%208.4-777bb4?logo=php)](https://www.php.net/)
[![Laravel Framework](https://img.shields.io/badge/Laravel-11.x-ff2d20?logo=laravel)](https://laravel.com/)
[![Sanctum](https://img.shields.io/badge/Auth-Laravel%20Sanctum-red)](https://laravel.com/docs/sanctum)
[![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%2B%20Vanilla%20CSS%20%2B%20ES6-38bdf8)](https://github.com/)
[![Zero-Config Demo](https://img.shields.io/badge/Demo-GitHub%20Pages%20Ready-10b981)](https://github.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An enterprise-grade, clearance-gated Document Access Management System built with a **decoupled dual-adapter architecture**. Features multi-version file lifecycle tracking, cryptographic SHA-256 integrity inspection, 3-tier Role-Based Access Control (RBAC), and immutable security audit trails.

Designed as a premier portfolio centerpiece demonstrating modern backend security engineering, clean architectural decomposition, and a bespoke zero-dependency frontend design system.

---

## 🌟 Key Features

### 1. 3-Tier Enterprise Role-Based Access Control (RBAC)
- **Administrator (Level 5 Clearance)**: Global system oversight, user clearance management, category management, immutable audit log exploration, and permanent trash purge.
- **Compliance Operator (Level 4 Clearance)**: Regulatory review queue, document flagging/unflagging with audit justification, access log analysis.
- **Standard User (Level 1–3 Clearance)**: Clearance-scoped document access, drag-and-drop document ingestion, version bumping, and personal disposal archive.

### 2. Full Document Lifecycle & Versioning
- **Semantic Versioning (`v1`, `v2`, `v3`)**: Every document change tracks version numbers, changelog notes, file sizes, and cryptographic SHA-256 hashes without overwriting previous versions.
- **In-Browser Document Previewer**: Sandboxed PDF inspection and high-resolution image preview modal with version history timeline.
- **Preserved Original Filename Streaming**: Secure download pipeline streaming bytes with sanitized original filenames rather than internal disk hashes.
- **Two-Stage Disposal Lifecycle**: User soft-delete to trash with instant restoration or role-gated permanent purge.

### 3. Comprehensive Security Hardening
- **SQL Injection Immunity**: Procedural `mysqli_real_escape_string` queries completely replaced by parameterized PDO queries via Laravel Eloquent ORM.
- **Remote Code Execution (RCE) Defense**: Uploaded files stored on a private disk outside the public web root (`storage/app/documents`) with non-executable permissions.
- **MIME & Magic-Byte Verification**: Server-side validation via PHP `finfo` against strict allowlists, preventing file extension spoofing.
- **Authentication & Rate Limiting**: Token-based authentication using Laravel Sanctum with route-level rate limiting.

### 4. Evaluator & Recruiter Showcase UX
- **1-Click Role Switcher Widget**: Instantly test the interface as **Elena Vance** (Admin L5), **Marcus Chen** (Operator L4), or **Sophia Reyes** (User L2) to observe real-time clearance filtering.
- **Dual-Mode Adapter**: Runs completely standalone on **GitHub Pages** via LocalStorage mock persistence, or connects live to the Laravel 11 REST API.
- **Architecture & Security Tour Drawer**: Built-in slide-out panel breaking down legacy vs. modern code diffs, architectural decisions, and security checklists.

---

## 🏛️ System Architecture

```
+---------------------------------------------------------------------------------+
|                         DECOUPLED FRONTEND CLIENT                                |
|        (Plain HTML5 Semantic Markup + Modern Vanilla CSS + Native ES Modules)   |
|                                                                                 |
|   [Quick Role Switcher]   [Connection Badge]   [Recruiter Architecture Drawer]  |
|   [Explorer: Grid/Table]  [Document Preview]   [Upload/Versioning Modal]        |
+---------------------------------------------------------------------------------+
                                         |
                    +--------------------+--------------------+
                    |                                         |
                    v                                         v
   +---------------------------------+       +---------------------------------+
   |      Live API Client Adapter    |       |       Mock Store Adapter        |
   |      (Fetch + Bearer Token)     |       |    (LocalStorage + Demo Data)   |
   +---------------------------------+       +---------------------------------+
                    |                                         |
                    v                                         v
   +---------------------------------+       +---------------------------------+
   |      Laravel 11 REST API        |       |        GitHub Pages Demo        |
   |   (PHP 8.2+, Sanctum, RBAC)     |       |  (Instant recruiter inspection  |
   |   Eloquent ORM / SQLite / MySQL |       |    zero server setup needed)    |
   +---------------------------------+       +---------------------------------+
```

---

## 🚀 Quick Start Guide

### Option A: Instant Client Demo (Zero Backend Required)
The `frontend/` directory is 100% self-contained with no build steps or `node_modules` required:
```bash
# Serve frontend locally using PHP or any static web server
php -S 127.0.0.1:8080 -t frontend
```
Visit `http://localhost:8080` in your browser. All features (role switching, upload, versioning, preview) work interactively out of the box using client storage.

### Option B: Full-Stack with Laravel 11 Backend
```bash
# 1. Navigate to backend and install dependencies
cd backend
composer install

# 2. Run migrations and seed database with demo personas
php artisan migrate:fresh --seed

# 3. Start Laravel development server
php artisan serve
```
Backend API will be live at `http://127.0.0.1:8000/api/v1`.

### Option C: Docker Containerization
```bash
# Launch both backend and frontend with Docker Compose
docker compose up -d
```

---

## 🧪 Automated Testing

Run the feature test suite covering authentication, RBAC clearance gates, document versioning, upload validation, and audit logging:
```bash
cd backend
php artisan test
```

---

## 📦 Legacy Migration Command
If migrating from an existing school deployment of `dams_db`:
```bash
php artisan dms:import-legacy --database=dams_db --username=root
```
Preserves existing users, categories, documents, and historical access logs into the versioned Eloquent schema.

---

## 📄 License
Released under the [MIT License](LICENSE).
