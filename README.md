# 大学生成绩管理系统（Java Web 课程设计）

一个前后端分离、通过 Nginx 反向代理的大学成绩管理系统。系统覆盖管理员、教师、学生三种角色，围绕“专业—班级—学生—学期—课程—教学班—成绩”组织业务，包含基础数据维护、教学班管理、成绩录入/草稿/发布/撤回、学生成绩查询与绩点统计。

## 1. 技术栈与版本

| 层次 | 技术 |
| --- | --- |
| JDK | Java 8（本机已验证：1.8.0_141） |
| 构建 | Maven 3.9.4（Maven 3.8+ 均可） |
| 后端 | Spring Boot 2.7.18、MyBatis 2.3.2、MyBatis XML |
| 数据库 | MySQL 8.0+（本机使用 MySQL 8.0.45） |
| 前端 | 原生 HTML5 + CSS3 + JavaScript，无 npm 依赖 |
| 反向代理 | Nginx 1.18.0（Windows 版，已随包提供） |
| 鉴权 | Session + 拦截器 + 自定义 `@RequireRole` 角色校验 |

> 说明：为了方便在本机直接编译、启动和联调，采用了与 JDK 8 兼容且运行稳定的 Spring Boot 2.7.18 组合，而不是强依赖最新版 JDK/Spring Boot。项目使用 Maven 标准目录，源码可以用 Maven 重新构建。随包已附带构建好的可执行 jar，可直接运行。

数据库连接账号：`****`，密码：`****`（与题目环境一致）。配置文件：`grade-management/src/main/resources/application.yml`。

## 2. 目录结构

```text
大学生成绩管理系统/
├── grade-management/                       Maven 后端工程
│   ├── pom.xml
│   ├── src/main/java/com/grade/
│   │   ├── GradeManagementApplication.java
│   │   ├── config/
│   │   │   ├── AuthInterceptor.java
│   │   │   ├── GlobalExceptionHandler.java
│   │   │   └── WebMvcConfig.java
│   │   ├── controller/
│   │   │   ├── AuthController.java
│   │   │   ├── BaseDataController.java
│   │   │   ├── DashboardController.java
│   │   │   ├── GradeController.java
│   │   │   ├── OfferingController.java
│   │   │   ├── StudentController.java
│   │   │   └── TeacherController.java
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── mapper/
│   │   ├── service/
│   │   │   └── impl/
│   │   └── utils/
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   ├── mapper/                         MyBatis XML
│   │   └── db/grade_management.sql
│   └── target/grade-management-1.0.0.jar   已构建的可执行 jar
├── nginx/
│   └── nginx-1.18.0/
│       ├── nginx.exe
│       ├── conf/nginx.conf                 前端静态资源 + /api 反向代理
│       └── html/grade-system/
│           ├── index.html                  登录后主页面
│           ├── login.html                  登录页
│           ├── css/                        页面样式
│           ├── js/                         fetch 封装、公共 UI、图标、路由与页面逻辑
│           └── favicon.svg
├── grade_management.sql                    建库、建表、测试数据脚本
├── init-db.bat                             一键导入数据库
├── start-backend.bat                       启动 Spring Boot 后端（8081）
├── start-nginx.bat                         启动 Nginx 并打开浏览器（8080）
├── stop-nginx.bat                          停止 Nginx
├── start-all.bat                           启动后端 + Nginx
├── README.md
└── .gitignore
```

## 3. 快速启动

### 方式一：按顺序操作（推荐）

1. **导入数据库**：双击 `init-db.bat`，或者执行：
   ```bash
   mysql -uroot -pqwer1234 --default-character-set=utf8mb4 < grade_management.sql
   ```
   数据库名为 `grade_management`，脚本会清空并重建该库。
2. **启动后端**：双击 `start-backend.bat`，或者：
   ```bash
   cd grade-management
   java -jar target/grade-management-1.0.0.jar
   ```
3. **启动 Nginx**：双击 `start-nginx.bat`，或者：
   ```bash
   cd nginx/nginx-1.18.0
   nginx.exe
   ```
4. 浏览器访问：<http://localhost:8080>

### 方式二：一键启动

先执行一次 `init-db.bat` 导入数据，然后双击 `start-all.bat`。

### 重新构建后端

```bash
cd grade-management
mvn clean package -DskipTests
java -jar target/grade-management-1.0.0.jar
```

Maven 编译时必须使用 JDK（`JAVA_HOME` 指向 JDK 而不是 JRE）。本包已附可执行 jar，正常运行时使用 JRE 即可。

## 4. 演示账号

所有演示账号密码均为：`123456`。

| 角色 | 账号 | 姓名 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | 系统管理员 | 维护学生、教师、基础数据、教学班，可撤回已发布成绩 |
| 教师 | `T1001` | 张伟 | 10 个教学班，当前学期有已发布/待发布/部分录入数据 |
| 教师 | `T1002` ~ `T1005` | 李娜、王强、刘敏、陈晨 | 用于验证教师数据隔离 |
| 学生 | `2023010101` | 王梓涵 | 计算机2301班，当前及历史学期均有已发布成绩 |
| 学生 | 其余学号 | — | 覆盖 4 个专业、8 个班级，每个班级 5 人 |

## 5. 功能清单

- **登录 / 退出**：统一账号登录；SQL 注入无关的参数化 SQL；密码使用 PBKDF2 加盐摘要；登录后重建 Session。
- **管理员**
  - 工作台：学生/教师/教学班/课程数量、当前学期、成绩分布、及格率等。
  - 学生管理：查询、按班级筛选、新增、编辑、转班、重置密码、删除（已有已发布成绩不可删）。
  - 教师管理：查询、新增、编辑、重置密码、删除（仍有教学班不可删）。
  - 基础数据：专业、班级、学期、课程的增删改查；当前学期在同一时刻唯一。
  - 教学班：按学期/关键字筛选，新增、编辑（教师/比例）、删除（已发布不可删）、查看/录入成绩。
- **教师**
  - 工作台：个人教学班、覆盖学生、成绩分布。
  - 仅能查看自己负责的教学班；可录入平时/期末成绩、保存草稿、发布、查看详情。
  - 成绩发布后不可直接修改（需管理员撤回）。
- **学生**
  - 仅能查看自己的、状态为“已发布”的成绩；按学期筛选；加权平均分、平均绩点、学分统计；打印成绩单。
  - 草稿、未发布成绩不会返回给前端。

## 6. 核心业务规则

- 总评：`总评 = 平时成绩 × 平时比例 + 期末成绩 × 期末比例`，结果保留 1 位小数，成绩范围 0–100。
- 等级：A（≥90）、B（≥80）、C（≥70）、D（≥60）、F（<60）。
- 绩点：4.0 制分段（90+ = 4.0；85+ = 3.7；82+ = 3.3；78+ = 3.0；75+ = 2.7；72+ = 2.3；68+ = 2.0；64+ = 1.5；60+ = 1.0；其余 0）。
- 学生加权平均分、平均绩点按课程学分加权。
- 教学班由“课程 + 班级 + 学期”唯一确定；开课时自动为班级全部学生生成成绩记录。
- 新建学生或转班时，自动加入当前学期新班级的教学班；转班时保留历史已发布成绩。
- 发布成绩前必须所有学生平时与期末成绩都完整；发布后学生可见；管理员可撤回后重新编辑。
- 多表操作使用 `@Transactional`：创建学生（用户+学生+选课）、创建教学班（教学班+成绩）、保存/发布成绩等。

## 7. 数据库表

| 表 | 说明 |
| --- | --- |
| `sys_user` | 统一登录账号；角色 ADMIN/TEACHER/STUDENT |
| `major` | 专业 |
| `class_info` | 班级，归属专业，含入学年份 |
| `student` | 学生档案，关联系统账号与班级 |
| `teacher` | 教师档案，关联系统账号 |
| `semester` | 学期，`is_current` 标记当前学期 |
| `course` | 课程，含学分、学时、性质 |
| `course_offering` | 教学班：课程/教师/班级/学期/成绩比例 |
| `grade` | 成绩：平时、期末、总评、绩点、等级、草稿/发布状态 |

测试数据规模：46 个账号、4 个专业、8 个班级、40 名学生、5 名教师、8 门课程、3 个学期、48 个教学班、240 条成绩（190 条已发布、50 条草稿，其中包含部分录入与完全未录入的教学班）。

## 8. 主要接口

除 `/auth/login` 外，接口均需登录 Session；角色限制由后端拦截器校验。

| 方法 | 路径 | 角色 | 说明 |
| --- | --- | --- | --- |
| POST | `/auth/login` | 公开 | 登录 |
| POST | `/auth/logout` | 已登录 | 退出 |
| GET | `/auth/me` | 已登录 | 当前登录用户 |
| GET | `/dashboard/summary` | 管理员/教师 | 工作台统计 |
| GET/POST/PUT/DELETE | `/students`、`/students/{id}` | 管理员 | 学生管理 |
| POST | `/students/{id}/reset-password` | 管理员 | 重置为 123456 |
| GET/POST/PUT/DELETE | `/teachers`、`/teachers/{id}` | 管理员 | 教师管理 |
| GET/POST/PUT/DELETE | `/majors`、`/classes`、`/semesters`、`/courses` | 登录用户可查；管理员可写 | 基础数据 |
| GET | `/offerings`、`/offerings/{id}` | 管理员/教师 | 教学班查询（教师自动限定本人） |
| POST/PUT/DELETE | `/offerings`、`/offerings/{id}` | 管理员 | 教学班维护 |
| GET | `/offerings/{id}/grades` | 管理员/任课教师 | 成绩单 |
| PUT | `/offerings/{id}/grades` | 管理员/任课教师 | 保存草稿 |
| POST | `/offerings/{id}/grades/publish` | 管理员/任课教师 | 发布 |
| POST | `/offerings/{id}/grades/unpublish` | 管理员 | 撤回发布 |
| GET | `/my/grades` | 学生 | 个人已发布成绩 |

Nginx 会把 `http://localhost:8080/api/...` 重写并代理到 `http://127.0.0.1:8081/...`，配置见 `nginx/nginx-1.18.0/conf/nginx.conf`。

## 9. 启动注意事项

- 默认端口：前端 Nginx `8080`，后端 Spring Boot `8081`。如被其他项目（例如黑马点评）占用，请先停止旧服务，或同时修改 `application.yml` 的 `server.port` 与 `nginx.conf` 的 `listen` / `proxy_pass`。
- 如果 MySQL 密码不是 `qwer1234`，请修改 `application.yml` 的 `spring.datasource.password`，并同步修改 `init-db.bat` 中的 `MYSQL_PWD`。
- `init-db.bat` 会重建 `grade_management` 数据库，正式演示前导入一次即可；不要在有正式数据时重复执行。
- 前端是 hash 路由（`index.html#/students` 等），不需要额外配置前端路由重写。
- `start-backend.bat` 依赖已附的 jar；如果删除 `target` 后重新运行，会自动调用 Maven 构建。
- Nginx 停止：双击 `stop-nginx.bat`，或执行 `nginx.exe -s stop`。
- 提交课程设计材料前，请按考核要求把压缩包重命名为“学号+姓名.zip”；课程设计报告为单独附件。

## 10. 课程设计实现要点（答辩可用）

1. **三层结构**：`Controller` 接收请求，`Service` 处理业务，`Mapper` 通过 MyBatis XML 访问 MySQL。
2. **登录鉴权**：登录成功后把 `LoginUser` 放入 Session；`AuthInterceptor` 统一校验 Session，并通过 `@RequireRole` 做接口级角色控制。
3. **横向越权防护**：教师查询教学班时，Service 层强制附加 `teacher_id = 当前教师 id`；查看/保存成绩前再次校验教学班归属。
4. **事务一致性**：新增学生时同时写账号、学生档案、当前学期成绩记录；开课同时写教学班与成绩记录；保存/发布成绩在事务内批量更新。
5. **成绩计算复用**：后端 `GradeCalculator` 与前端预览采用同一套分段规则，保存和发布时以服务端计算结果为准。
6. **Nginx 代理**：前端静态资源与 API 同源部署，浏览器无需处理跨域；Nginx 将 `/api` 剥离后转发至 Spring Boot。
7. **前端交互**：原生 JavaScript 实现 hash 路由、权限菜单、表格筛选、弹窗表单、确认框、Toast、成绩实时预览和打印样式，不依赖外部 CDN，断网也可演示。
