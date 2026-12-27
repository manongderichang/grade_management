-- ============================================================
-- 大学生成绩管理系统 数据库脚本
-- MySQL 8.0+
-- 说明：脚本会重建 grade_management 数据库，请勿在生产库执行。
-- 演示账号默认密码均为：123456
-- ============================================================

DROP DATABASE IF EXISTS grade_management;
CREATE DATABASE grade_management
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE grade_management;

-- ------------------------------------------------------------
-- 用户表：管理员、教师、学生统一登录
-- ------------------------------------------------------------
CREATE TABLE sys_user (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    username    VARCHAR(40)  NOT NULL COMMENT '登录账号',
    password    VARCHAR(200) NOT NULL COMMENT 'PBKDF2 密码摘要',
    role        ENUM('ADMIN','TEACHER','STUDENT') NOT NULL COMMENT '角色',
    real_name   VARCHAR(40)  NOT NULL COMMENT '真实姓名',
    phone       VARCHAR(20)  DEFAULT NULL,
    status      TINYINT      NOT NULL DEFAULT 1 COMMENT '1启用 0停用',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户';

-- ------------------------------------------------------------
-- 专业
-- ------------------------------------------------------------
CREATE TABLE major (
    id             BIGINT      NOT NULL AUTO_INCREMENT,
    major_code     VARCHAR(20) NOT NULL,
    major_name     VARCHAR(50) NOT NULL,
    college_name   VARCHAR(50) NOT NULL,
    duration_years TINYINT     NOT NULL DEFAULT 4,
    created_at     DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_major_code (major_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专业';

-- ------------------------------------------------------------
-- 班级
-- ------------------------------------------------------------
CREATE TABLE class_info (
    id          BIGINT      NOT NULL AUTO_INCREMENT,
    class_code  VARCHAR(20) NOT NULL,
    class_name  VARCHAR(50) NOT NULL,
    major_id    BIGINT      NOT NULL,
    grade_year  SMALLINT    NOT NULL COMMENT '入学年份',
    advisor     VARCHAR(40) DEFAULT NULL COMMENT '辅导员',
    created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_class_code (class_code),
    KEY idx_class_major (major_id),
    CONSTRAINT fk_class_major FOREIGN KEY (major_id) REFERENCES major (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='班级';

-- ------------------------------------------------------------
-- 教师
-- ------------------------------------------------------------
CREATE TABLE teacher (
    id           BIGINT      NOT NULL AUTO_INCREMENT,
    user_id      BIGINT      NOT NULL,
    teacher_no   VARCHAR(20) NOT NULL,
    title        VARCHAR(20) NOT NULL,
    college_name VARCHAR(50) NOT NULL,
    phone        VARCHAR(20) DEFAULT NULL,
    created_at   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_teacher_user (user_id),
    UNIQUE KEY uk_teacher_no (teacher_no),
    CONSTRAINT fk_teacher_user FOREIGN KEY (user_id) REFERENCES sys_user (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教师';

-- ------------------------------------------------------------
-- 学生
-- ------------------------------------------------------------
CREATE TABLE student (
    id          BIGINT      NOT NULL AUTO_INCREMENT,
    user_id     BIGINT      NOT NULL,
    student_no  VARCHAR(20) NOT NULL,
    gender      VARCHAR(2)  NOT NULL,
    class_id    BIGINT      NOT NULL,
    phone       VARCHAR(20) DEFAULT NULL,
    created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_user (user_id),
    UNIQUE KEY uk_student_no (student_no),
    KEY idx_student_class (class_id),
    CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES sys_user (id) ON DELETE CASCADE,
    CONSTRAINT fk_student_class FOREIGN KEY (class_id) REFERENCES class_info (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生';

-- ------------------------------------------------------------
-- 学期
-- ------------------------------------------------------------
CREATE TABLE semester (
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    semester_code VARCHAR(20) NOT NULL,
    semester_name VARCHAR(50) NOT NULL,
    start_date    DATE        NOT NULL,
    end_date      DATE        NOT NULL,
    is_current    TINYINT     NOT NULL DEFAULT 0 COMMENT '1当前学期',
    created_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_semester_code (semester_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学期';

-- ------------------------------------------------------------
-- 课程
-- ------------------------------------------------------------
CREATE TABLE course (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    course_code  VARCHAR(20)  NOT NULL,
    course_name  VARCHAR(60)  NOT NULL,
    credit       DECIMAL(4,1) NOT NULL,
    total_hours  INT          NOT NULL,
    course_type  VARCHAR(20)  NOT NULL,
    college_name VARCHAR(50)  NOT NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_course_code (course_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程';

-- ------------------------------------------------------------
-- 教学班：某学期、某课程、某教师、某班级
-- ------------------------------------------------------------
CREATE TABLE course_offering (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    course_id   BIGINT       NOT NULL,
    teacher_id  BIGINT       NOT NULL,
    class_id    BIGINT       NOT NULL,
    semester_id BIGINT       NOT NULL,
    usual_ratio DECIMAL(5,2) NOT NULL DEFAULT 30.00 COMMENT '平时成绩占比',
    exam_ratio  DECIMAL(5,2) NOT NULL DEFAULT 70.00 COMMENT '期末成绩占比',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_offering (course_id, class_id, semester_id),
    KEY idx_offering_teacher (teacher_id),
    KEY idx_offering_semester (semester_id),
    KEY idx_offering_class (class_id),
    CONSTRAINT fk_offering_course FOREIGN KEY (course_id) REFERENCES course (id),
    CONSTRAINT fk_offering_teacher FOREIGN KEY (teacher_id) REFERENCES teacher (id),
    CONSTRAINT fk_offering_class FOREIGN KEY (class_id) REFERENCES class_info (id),
    CONSTRAINT fk_offering_semester FOREIGN KEY (semester_id) REFERENCES semester (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教学班';

-- ------------------------------------------------------------
-- 成绩：开课时按班级学生批量生成，教师录入后发布
-- ------------------------------------------------------------
CREATE TABLE grade (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    offering_id  BIGINT       NOT NULL,
    student_id   BIGINT       NOT NULL,
    usual_score  DECIMAL(5,2) DEFAULT NULL,
    exam_score   DECIMAL(5,2) DEFAULT NULL,
    total_score  DECIMAL(5,1) DEFAULT NULL,
    grade_point  DECIMAL(3,2) DEFAULT NULL,
    letter_grade VARCHAR(2)   DEFAULT NULL,
    status       ENUM('DRAFT','PUBLISHED') NOT NULL DEFAULT 'DRAFT',
    updated_by   BIGINT       DEFAULT NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_grade_offering_student (offering_id, student_id),
    KEY idx_grade_student (student_id),
    KEY idx_grade_status (status),
    CONSTRAINT fk_grade_offering FOREIGN KEY (offering_id) REFERENCES course_offering (id) ON DELETE CASCADE,
    CONSTRAINT fk_grade_student FOREIGN KEY (student_id) REFERENCES student (id) ON DELETE CASCADE,
    CONSTRAINT fk_grade_updated_by FOREIGN KEY (updated_by) REFERENCES sys_user (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='成绩';

-- ============================================================
-- 测试数据
-- 演示账号（密码均为 123456）：
--   管理员：admin
--   教师：T1001 ~ T1005
--   学生：学号（如 2023010101）
-- ============================================================
INSERT INTO sys_user (id, username, password, role, real_name, phone, status) VALUES
(1, 'admin', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'ADMIN', '系统管理员', '13800000000', 1),
(2, 'T1001', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'TEACHER', '张伟', '13800000001', 1),
(3, 'T1002', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'TEACHER', '李娜', '13800000002', 1),
(4, 'T1003', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'TEACHER', '王强', '13800000003', 1),
(5, 'T1004', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'TEACHER', '刘敏', '13800000004', 1),
(6, 'T1005', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'TEACHER', '陈晨', '13800000005', 1),
(7, '2023010101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '王梓涵', '13900000001', 1),
(8, '2023010102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '李思琪', '13900000002', 1),
(9, '2023010103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '张浩然', '13900000003', 1),
(10, '2023010104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '刘雨桐', '13900000004', 1),
(11, '2023010105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '陈子轩', '13900000005', 1),
(12, '2023010201', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '赵一鸣', '13900000006', 1),
(13, '2023010202', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '孙婉清', '13900000007', 1),
(14, '2023010203', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '周俊杰', '13900000008', 1),
(15, '2023010204', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '吴梦琪', '13900000009', 1),
(16, '2023010205', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '郑博文', '13900000010', 1),
(17, '2023020101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '徐嘉怡', '13900000011', 1),
(18, '2023020102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '马天宇', '13900000012', 1),
(19, '2023020103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '朱晓彤', '13900000013', 1),
(20, '2023020104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '胡文博', '13900000014', 1),
(21, '2023020105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '郭欣怡', '13900000015', 1),
(22, '2023030101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '何宇航', '13900000016', 1),
(23, '2023030102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '高梦雪', '13900000017', 1),
(24, '2023030103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '林俊熙', '13900000018', 1),
(25, '2023030104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '罗诗涵', '13900000019', 1),
(26, '2023030105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '梁家豪', '13900000020', 1),
(27, '2024010101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '宋佳宁', '13900000021', 1),
(28, '2024010102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '唐子墨', '13900000022', 1),
(29, '2024010103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '许若曦', '13900000023', 1),
(30, '2024010104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '韩宇航', '13900000024', 1),
(31, '2024010105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '冯雨欣', '13900000025', 1),
(32, '2024020101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '邓明哲', '13900000026', 1),
(33, '2024020102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '曹诗雨', '13900000027', 1),
(34, '2024020103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '彭家豪', '13900000028', 1),
(35, '2024020104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '曾思怡', '13900000029', 1),
(36, '2024020105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '萧逸飞', '13900000030', 1),
(37, '2024030101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '田欣怡', '13900000031', 1),
(38, '2024030102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '董宇轩', '13900000032', 1),
(39, '2024030103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '袁梦洁', '13900000033', 1),
(40, '2024030104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '潘俊宇', '13900000034', 1),
(41, '2024030105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '于佳琪', '13900000035', 1),
(42, '2024040101', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '蒋昊然', '13900000036', 1),
(43, '2024040102', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '蔡雨萱', '13900000037', 1),
(44, '2024040103', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '余明轩', '13900000038', 1),
(45, '2024040104', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '杜若溪', '13900000039', 1),
(46, '2024040105', 'pbkdf2$120000$WR09/FEKxCCTtxpQF4vf8Q==$c3uLtc3sW7gbfCUxZKE9rCM8exN5e/QCbROJEZzS+ZA=', 'STUDENT', '叶星辰', '13900000040', 1);

INSERT INTO major (id, major_code, major_name, college_name, duration_years) VALUES
(1, 'CS', '计算机科学与技术', '计算机学院', 4),
(2, 'SE', '软件工程', '计算机学院', 4),
(3, 'DS', '数据科学与大数据技术', '信息工程学院', 4),
(4, 'AI', '人工智能', '信息工程学院', 4);

INSERT INTO class_info (id, class_code, class_name, major_id, grade_year, advisor) VALUES
(1, 'CS2301', '计算机2301班', 1, 2023, '王芳'),
(2, 'CS2302', '计算机2302班', 1, 2023, '王芳'),
(3, 'SE2301', '软件2301班', 2, 2023, '刘洋'),
(4, 'DS2301', '数据2301班', 3, 2023, '陈静'),
(5, 'CS2401', '计算机2401班', 1, 2024, '王芳'),
(6, 'SE2401', '软件2401班', 2, 2024, '刘洋'),
(7, 'DS2401', '数据2401班', 3, 2024, '陈静'),
(8, 'AI2401', '人工智能2401班', 4, 2024, '赵磊');

INSERT INTO teacher (id, user_id, teacher_no, title, college_name, phone) VALUES
(1, 2, 'T1001', '副教授', '计算机学院', '13800000001'),
(2, 3, 'T1002', '讲师', '计算机学院', '13800000002'),
(3, 4, 'T1003', '教授', '信息工程学院', '13800000003'),
(4, 5, 'T1004', '讲师', '外国语学院', '13800000004'),
(5, 6, 'T1005', '讲师', '计算机学院', '13800000005');

INSERT INTO student (id, user_id, student_no, gender, class_id, phone) VALUES
(1, 7, '2023010101', '男', 1, '13900000001'),
(2, 8, '2023010102', '女', 1, '13900000002'),
(3, 9, '2023010103', '男', 1, '13900000003'),
(4, 10, '2023010104', '女', 1, '13900000004'),
(5, 11, '2023010105', '男', 1, '13900000005'),
(6, 12, '2023010201', '男', 2, '13900000006'),
(7, 13, '2023010202', '女', 2, '13900000007'),
(8, 14, '2023010203', '男', 2, '13900000008'),
(9, 15, '2023010204', '女', 2, '13900000009'),
(10, 16, '2023010205', '男', 2, '13900000010'),
(11, 17, '2023020101', '女', 3, '13900000011'),
(12, 18, '2023020102', '男', 3, '13900000012'),
(13, 19, '2023020103', '女', 3, '13900000013'),
(14, 20, '2023020104', '男', 3, '13900000014'),
(15, 21, '2023020105', '女', 3, '13900000015'),
(16, 22, '2023030101', '男', 4, '13900000016'),
(17, 23, '2023030102', '女', 4, '13900000017'),
(18, 24, '2023030103', '男', 4, '13900000018'),
(19, 25, '2023030104', '女', 4, '13900000019'),
(20, 26, '2023030105', '男', 4, '13900000020'),
(21, 27, '2024010101', '女', 5, '13900000021'),
(22, 28, '2024010102', '男', 5, '13900000022'),
(23, 29, '2024010103', '女', 5, '13900000023'),
(24, 30, '2024010104', '男', 5, '13900000024'),
(25, 31, '2024010105', '女', 5, '13900000025'),
(26, 32, '2024020101', '男', 6, '13900000026'),
(27, 33, '2024020102', '女', 6, '13900000027'),
(28, 34, '2024020103', '男', 6, '13900000028'),
(29, 35, '2024020104', '女', 6, '13900000029'),
(30, 36, '2024020105', '男', 6, '13900000030'),
(31, 37, '2024030101', '女', 7, '13900000031'),
(32, 38, '2024030102', '男', 7, '13900000032'),
(33, 39, '2024030103', '女', 7, '13900000033'),
(34, 40, '2024030104', '男', 7, '13900000034'),
(35, 41, '2024030105', '女', 7, '13900000035'),
(36, 42, '2024040101', '男', 8, '13900000036'),
(37, 43, '2024040102', '女', 8, '13900000037'),
(38, 44, '2024040103', '男', 8, '13900000038'),
(39, 45, '2024040104', '女', 8, '13900000039'),
(40, 46, '2024040105', '男', 8, '13900000040');

INSERT INTO semester (id, semester_code, semester_name, start_date, end_date, is_current) VALUES
(1, '2025-2026-1', '2025-2026学年第一学期', '2025-09-01', '2026-01-16', 0),
(2, '2025-2026-2', '2025-2026学年第二学期', '2026-02-23', '2026-07-03', 0),
(3, '2026-2027-1', '2026-2027学年第一学期', '2026-09-01', '2027-01-15', 1);

INSERT INTO course (id, course_code, course_name, credit, total_hours, course_type, college_name) VALUES
(1, 'CS101', 'Java Web应用开发', 3.0, 48, '专业必修', '计算机学院'),
(2, 'CS102', '数据库系统原理', 3.5, 56, '专业必修', '计算机学院'),
(3, 'CS103', '数据结构', 4.0, 64, '专业必修', '计算机学院'),
(4, 'CS104', '计算机网络', 3.0, 48, '专业必修', '计算机学院'),
(5, 'SE201', '软件工程导论', 2.5, 40, '专业必修', '计算机学院'),
(6, 'DS201', '大数据技术基础', 3.0, 48, '专业选修', '信息工程学院'),
(7, 'AI201', '机器学习基础', 3.0, 48, '专业选修', '信息工程学院'),
(8, 'GEN101', '大学英语', 2.0, 32, '公共必修', '外国语学院');

-- 第一学期（历史学期，成绩全部发布）
INSERT INTO course_offering (id, course_id, teacher_id, class_id, semester_id, usual_ratio, exam_ratio) VALUES
(1, 1, 1, 1, 1, 30.00, 70.00),
(2, 2, 2, 1, 1, 30.00, 70.00),
(3, 1, 1, 2, 1, 30.00, 70.00),
(4, 2, 2, 2, 1, 30.00, 70.00),
(5, 1, 1, 3, 1, 30.00, 70.00),
(6, 2, 2, 3, 1, 30.00, 70.00),
(7, 2, 2, 4, 1, 30.00, 70.00),
(8, 3, 3, 4, 1, 30.00, 70.00),
(9, 1, 1, 5, 1, 30.00, 70.00),
(10, 2, 2, 5, 1, 30.00, 70.00),
(11, 1, 1, 6, 1, 30.00, 70.00),
(12, 2, 2, 6, 1, 30.00, 70.00),
(13, 2, 2, 7, 1, 30.00, 70.00),
(14, 3, 3, 7, 1, 30.00, 70.00),
(15, 7, 3, 8, 1, 30.00, 70.00),
(16, 2, 2, 8, 1, 30.00, 70.00);

-- 第二学期（历史学期，成绩全部发布）
INSERT INTO course_offering (id, course_id, teacher_id, class_id, semester_id, usual_ratio, exam_ratio) VALUES
(17, 3, 3, 1, 2, 30.00, 70.00),
(18, 4, 5, 1, 2, 30.00, 70.00),
(19, 3, 3, 2, 2, 30.00, 70.00),
(20, 4, 5, 2, 2, 30.00, 70.00),
(21, 3, 3, 3, 2, 30.00, 70.00),
(22, 4, 5, 3, 2, 30.00, 70.00),
(23, 1, 5, 4, 2, 30.00, 70.00),
(24, 6, 3, 4, 2, 30.00, 70.00),
(25, 3, 3, 5, 2, 30.00, 70.00),
(26, 4, 5, 5, 2, 30.00, 70.00),
(27, 3, 3, 6, 2, 30.00, 70.00),
(28, 4, 5, 6, 2, 30.00, 70.00),
(29, 1, 5, 7, 2, 30.00, 70.00),
(30, 6, 3, 7, 2, 30.00, 70.00),
(31, 1, 5, 8, 2, 30.00, 70.00),
(32, 3, 3, 8, 2, 30.00, 70.00);

-- 当前学期：
-- 33~38 为已发布，39~42 已录完待发布，43~45 部分录入，46~48 尚未录入
INSERT INTO course_offering (id, course_id, teacher_id, class_id, semester_id, usual_ratio, exam_ratio) VALUES
(33, 5, 1, 1, 3, 30.00, 70.00),
(34, 8, 4, 1, 3, 40.00, 60.00),
(35, 5, 1, 2, 3, 30.00, 70.00),
(36, 8, 4, 2, 3, 40.00, 60.00),
(37, 5, 1, 3, 3, 30.00, 70.00),
(38, 8, 4, 3, 3, 40.00, 60.00),
(39, 7, 3, 4, 3, 30.00, 70.00),
(40, 8, 4, 4, 3, 40.00, 60.00),
(41, 5, 1, 5, 3, 30.00, 70.00),
(42, 8, 4, 5, 3, 40.00, 60.00),
(43, 5, 1, 6, 3, 30.00, 70.00),
(44, 8, 4, 6, 3, 40.00, 60.00),
(45, 7, 3, 7, 3, 30.00, 70.00),
(46, 8, 4, 7, 3, 40.00, 60.00),
(47, 6, 3, 8, 3, 30.00, 70.00),
(48, 8, 4, 8, 3, 40.00, 60.00);

-- ------------------------------------------------------------
-- 批量生成成绩记录（每个教学班 5 条，共 240 条）
-- 使用固定公式生成可复现的测试分数
-- ------------------------------------------------------------
DROP TEMPORARY TABLE IF EXISTS tmp_grade_seed;

CREATE TEMPORARY TABLE tmp_grade_seed AS
SELECT a.offering_id,
       a.student_id,
       a.usual_score,
       a.exam_score,
       CASE
           WHEN a.usual_score IS NULL OR a.exam_score IS NULL THEN NULL
           ELSE ROUND((a.usual_score * a.usual_ratio + a.exam_score * a.exam_ratio) / 100, 1)
       END AS total_score,
       CASE WHEN a.is_current = 0 OR a.offering_id <= 38 THEN 'PUBLISHED' ELSE 'DRAFT' END AS status,
       a.teacher_user_id
FROM (
    SELECT x.offering_id,
           x.student_id,
           x.usual_ratio,
           x.exam_ratio,
           x.is_current,
           x.teacher_user_id,
           CASE
               WHEN x.is_current = 0 OR x.offering_id <= 42
                    OR (x.offering_id BETWEEN 43 AND 45 AND x.rn <= 3)
               THEN LEAST(100, 72 + MOD(x.student_id * 7 + x.offering_id * 3, 25))
               ELSE NULL
           END AS usual_score,
           CASE
               WHEN x.is_current = 0 OR x.offering_id <= 42
                    OR (x.offering_id BETWEEN 43 AND 45 AND x.rn <= 3)
               THEN LEAST(100, 58 + MOD(x.student_id * 11 + x.offering_id * 5, 37))
               ELSE NULL
           END AS exam_score
    FROM (
        SELECT o.id AS offering_id,
               s.id AS student_id,
               o.usual_ratio,
               o.exam_ratio,
               sem.is_current,
               t.user_id AS teacher_user_id,
               ROW_NUMBER() OVER (PARTITION BY o.id ORDER BY s.id) AS rn
        FROM course_offering o
        JOIN semester sem ON sem.id = o.semester_id
        JOIN student s ON s.class_id = o.class_id
        JOIN teacher t ON t.id = o.teacher_id
    ) x
) a;

INSERT INTO grade (offering_id, student_id, usual_score, exam_score, total_score,
                   grade_point, letter_grade, status, updated_by, created_at, updated_at)
SELECT offering_id,
       student_id,
       usual_score,
       exam_score,
       total_score,
       CASE
           WHEN total_score IS NULL THEN NULL
           WHEN total_score >= 90 THEN 4.0
           WHEN total_score >= 85 THEN 3.7
           WHEN total_score >= 82 THEN 3.3
           WHEN total_score >= 78 THEN 3.0
           WHEN total_score >= 75 THEN 2.7
           WHEN total_score >= 72 THEN 2.3
           WHEN total_score >= 68 THEN 2.0
           WHEN total_score >= 64 THEN 1.5
           WHEN total_score >= 60 THEN 1.0
           ELSE 0.0
       END AS grade_point,
       CASE
           WHEN total_score IS NULL THEN NULL
           WHEN total_score >= 90 THEN 'A'
           WHEN total_score >= 80 THEN 'B'
           WHEN total_score >= 70 THEN 'C'
           WHEN total_score >= 60 THEN 'D'
           ELSE 'F'
       END AS letter_grade,
       status,
       CASE WHEN usual_score IS NULL THEN NULL ELSE teacher_user_id END AS updated_by,
       NOW(),
       NOW()
FROM tmp_grade_seed
ORDER BY offering_id, student_id;

DROP TEMPORARY TABLE tmp_grade_seed;
