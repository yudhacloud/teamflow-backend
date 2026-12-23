const jsonContent = (schema) => ({
   "application/json": { schema },
});

const response = (description, schema) => ({
   description,
   content: jsonContent(schema),
});

const requestBody = (schema, description) => ({
   required: true,
   description,
   content: jsonContent(schema),
});

const pathId = (name, description = `${name} ID`) => ({
   name,
   in: "path",
   required: true,
   description,
   schema: { $ref: "#/components/schemas/Id" },
});

const secured = [{ bearerAuth: [] }];
const errorResponses = {
   "400": { $ref: "#/components/responses/BadRequest" },
   "401": { $ref: "#/components/responses/Unauthorized" },
   "403": { $ref: "#/components/responses/Forbidden" },
   "404": { $ref: "#/components/responses/NotFound" },
   "429": { $ref: "#/components/responses/TooManyRequests" },
   "500": { $ref: "#/components/responses/InternalServerError" },
};

const openApiSpec = {
   openapi: "3.0.3",
   info: {
      title: "TeamFlow Backend API",
      version: "1.0.0",
      description:
         "Dokumentasi API TeamFlow. Endpoint `/api` memiliki batas 100 request per 15 menit; endpoint register dan login memiliki batas tambahan 10 request per 15 menit. Request JSON dibatasi 100 KB.",
   },
   servers: [{ url: "/", description: "Origin API saat ini" }],
   tags: [
      { name: "System", description: "Status layanan" },
      { name: "Authentication", description: "Registrasi dan login" },
      { name: "Users", description: "Profil dan administrasi pengguna" },
      { name: "Projects", description: "Project dan daftar anggota turunan" },
      { name: "Tasks", description: "Task dan status task" },
      { name: "Assignees", description: "Penugasan user ke task" },
      { name: "Comments", description: "Komentar pada task" },
      { name: "Categories", description: "Kategori task" },
   ],
   paths: {
      "/": {
         get: {
            tags: ["System"],
            summary: "Health check",
            responses: {
               "200": response("API berjalan.", {
                  $ref: "#/components/schemas/MessageResponse",
               }),
            },
         },
      },
      "/api/auth/register": {
         post: {
            tags: ["Authentication"],
            summary: "Registrasi publik",
            description:
               "Membuat akun dengan role MEMBER. Field role dari client tidak digunakan.",
            requestBody: requestBody(
               { $ref: "#/components/schemas/RegisterRequest" },
               "Data akun baru."
            ),
            responses: {
               "201": response("Akun berhasil dibuat.", {
                  $ref: "#/components/schemas/EntityResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "409": { $ref: "#/components/responses/Conflict" },
               "429": { $ref: "#/components/responses/TooManyRequests" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/auth/login": {
         post: {
            tags: ["Authentication"],
            summary: "Login",
            requestBody: requestBody(
               { $ref: "#/components/schemas/LoginRequest" },
               "Email dan password."
            ),
            responses: {
               "200": response("Login berhasil.", {
                  $ref: "#/components/schemas/LoginResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "429": { $ref: "#/components/responses/TooManyRequests" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/users/me": {
         get: {
            tags: ["Users"],
            summary: "Lihat profil sendiri",
            security: secured,
            responses: {
               "200": response("Profil pengguna.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               ...errorResponses,
            },
         },
         put: {
            tags: ["Users"],
            summary: "Ubah profil sendiri",
            description: "Hanya nama dan email yang dapat diubah.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/ProfileRequest" },
               "Nama dan email baru."
            ),
            responses: {
               "200": response("Profil berhasil diubah.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "409": { $ref: "#/components/responses/Conflict" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/users": {
         get: {
            tags: ["Users"],
            summary: "Lihat seluruh pengguna",
            description: "Khusus ADMIN.",
            security: secured,
            responses: {
               "200": response("Daftar pengguna.", {
                  $ref: "#/components/schemas/SuccessUserListResponse",
               }),
               ...errorResponses,
            },
         },
         post: {
            tags: ["Users"],
            summary: "Buat pengguna",
            description: "Khusus ADMIN. Role default adalah MEMBER.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/CreateUserRequest" },
               "Data pengguna."
            ),
            responses: {
               "201": response("Pengguna berhasil dibuat.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "409": { $ref: "#/components/responses/Conflict" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/users/{id}": {
         parameters: [pathId("id", "ID pengguna.")],
         get: {
            tags: ["Users"],
            summary: "Lihat pengguna berdasarkan ID",
            description: "Khusus ADMIN.",
            security: secured,
            responses: {
               "200": response("Detail pengguna.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               ...errorResponses,
            },
         },
         put: {
            tags: ["Users"],
            summary: "Ubah profil pengguna",
            description: "Khusus ADMIN; tidak mengubah role.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/ProfileRequest" },
               "Nama dan email baru."
            ),
            responses: {
               "200": response("Pengguna berhasil diubah.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "409": { $ref: "#/components/responses/Conflict" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
         delete: {
            tags: ["Users"],
            summary: "Hapus pengguna",
            description: "Khusus ADMIN.",
            security: secured,
            responses: {
               "200": response("Pengguna berhasil dihapus.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               ...errorResponses,
            },
         },
      },
      "/api/users/{id}/role": {
         parameters: [pathId("id", "ID pengguna.")],
         patch: {
            tags: ["Users"],
            summary: "Ubah role pengguna",
            description: "Khusus ADMIN; perubahan role berlaku pada request berikutnya.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/UpdateRoleRequest" },
               "Role baru."
            ),
            responses: {
               "200": response("Role berhasil diubah.", {
                  $ref: "#/components/schemas/SuccessUserResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/projects": {
         get: {
            tags: ["Projects"],
            summary: "Lihat project yang dapat diakses",
            description: "ADMIN melihat semua project; PROJECT_OWNER hanya project miliknya.",
            security: secured,
            responses: {
               "200": response("Daftar project.", {
                  $ref: "#/components/schemas/ProjectListResponse",
               }),
               ...errorResponses,
            },
         },
         post: {
            tags: ["Projects"],
            summary: "Buat project",
            description: "ADMIN atau PROJECT_OWNER.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/ProjectRequest" },
               "Data project."
            ),
            responses: {
               "201": response("Project berhasil dibuat.", {
                  $ref: "#/components/schemas/ProjectResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/projects/{id}": {
         parameters: [pathId("id", "ID project.")],
         get: {
            tags: ["Projects"],
            summary: "Lihat detail project",
            description: "ADMIN dapat melihat semua; PROJECT_OWNER hanya project miliknya.",
            security: secured,
            responses: {
               "200": response("Detail project.", {
                  $ref: "#/components/schemas/ProjectResponse",
               }),
               ...errorResponses,
            },
         },
         put: {
            tags: ["Projects"],
            summary: "Ubah project",
            description: "ADMIN dapat mengubah semua project; PROJECT_OWNER hanya miliknya.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/ProjectRequest" },
               "Nama dan deskripsi project."
            ),
            responses: {
               "200": response("Project berhasil diubah.", {
                  $ref: "#/components/schemas/ProjectResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
         delete: {
            tags: ["Projects"],
            summary: "Hapus project",
            description: "ADMIN dapat menghapus semua project; PROJECT_OWNER hanya miliknya.",
            security: secured,
            responses: {
               "200": response("Project berhasil dihapus.", {
                  $ref: "#/components/schemas/MessageResponse",
               }),
               ...errorResponses,
            },
         },
      },
      "/api/projects/{id}/members": {
         parameters: [pathId("id", "ID project.")],
         get: {
            tags: ["Projects"],
            summary: "Lihat anggota project",
            description:
               "ADMIN atau pemilik project. Daftar anggota diturunkan dari user MEMBER yang ditugaskan ke minimal satu task; tambah/hapus penugasan dilakukan melalui endpoint assignee.",
            security: secured,
            responses: {
               "200": response("Daftar anggota project.", {
                  $ref: "#/components/schemas/ProjectMemberListResponse",
               }),
               ...errorResponses,
            },
         },
      },
      "/api/tasks": {
         get: {
            tags: ["Tasks"],
            summary: "Lihat task yang dapat diakses",
            description:
               "ADMIN melihat semua task; PROJECT_OWNER melihat task pada project miliknya; MEMBER hanya task yang ditugaskan kepadanya.",
            security: secured,
            responses: {
               "200": response("Daftar task.", {
                  $ref: "#/components/schemas/TaskListResponse",
               }),
               ...errorResponses,
            },
         },
         post: {
            tags: ["Tasks"],
            summary: "Buat task",
            description: "ADMIN dapat membuat task di semua project; PROJECT_OWNER hanya di project miliknya.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/CreateTaskRequest" },
               "Data task."
            ),
            responses: {
               "201": response("Task berhasil dibuat.", {
                  $ref: "#/components/schemas/TaskResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/tasks/{id}": {
         parameters: [pathId("id", "ID task.")],
         get: {
            tags: ["Tasks"],
            summary: "Lihat detail task",
            description: "Akses mengikuti role dan kepemilikan/penugasan task.",
            security: secured,
            responses: {
               "200": response("Detail task.", {
                  $ref: "#/components/schemas/TaskResponse",
               }),
               ...errorResponses,
            },
         },
         put: {
            tags: ["Tasks"],
            summary: "Ubah task",
            description: "ADMIN atau PROJECT_OWNER; MEMBER tidak dapat mengubah field selain status.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/UpdateTaskRequest" },
               "Field task yang akan diperbarui."
            ),
            responses: {
               "200": response("Task berhasil diubah.", {
                  $ref: "#/components/schemas/TaskResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
         delete: {
            tags: ["Tasks"],
            summary: "Hapus task",
            description: "ADMIN atau pemilik project.",
            security: secured,
            responses: {
               "200": response("Task berhasil dihapus.", {
                  $ref: "#/components/schemas/MessageResponse",
               }),
               ...errorResponses,
            },
         },
      },
      "/api/tasks/{id}/status": {
         parameters: [pathId("id", "ID task.")],
         patch: {
            tags: ["Tasks"],
            summary: "Ubah status task",
            description:
               "ADMIN dan PROJECT_OWNER dapat mengubah status task yang dapat dikelola. MEMBER hanya dapat mengubah status task yang ditugaskan kepadanya.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/UpdateTaskStatusRequest" },
               "Status baru."
            ),
            responses: {
               "200": response("Status task berhasil diubah.", {
                  $ref: "#/components/schemas/TaskResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "404": { $ref: "#/components/responses/NotFound" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/tasks/{taskId}/assignees": {
         parameters: [pathId("taskId", "ID task.")],
         get: {
            tags: ["Assignees"],
            summary: "Lihat daftar assignee",
            description:
               "ADMIN dan pemilik project dapat melihat semua assignee. MEMBER hanya dapat melihat assignee pada task yang ditugaskan kepadanya.",
            security: secured,
            responses: {
               "200": response("Daftar assignee.", {
                  $ref: "#/components/schemas/AssigneeListResponse",
               }),
               ...errorResponses,
            },
         },
         post: {
            tags: ["Assignees"],
            summary: "Tambahkan assignee",
            description: "ADMIN atau PROJECT_OWNER; user yang ditambahkan harus memiliki role MEMBER.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/CreateAssigneeRequest" },
               "ID user MEMBER."
            ),
            responses: {
               "201": response("Assignee berhasil ditambahkan.", {
                  $ref: "#/components/schemas/AssigneeResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "409": { $ref: "#/components/responses/Conflict" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/tasks/{taskId}/assignees/{userId}": {
         parameters: [
            pathId("taskId", "ID task."),
            pathId("userId", "ID user assignee."),
         ],
         delete: {
            tags: ["Assignees"],
            summary: "Hapus assignee",
            description: "ADMIN atau PROJECT_OWNER yang mengelola project.",
            security: secured,
            responses: {
               "200": response("Assignee berhasil dihapus.", {
                  $ref: "#/components/schemas/AssigneeResponse",
               }),
               ...errorResponses,
            },
         },
      },
      "/api/tasks/{taskId}/comments": {
         parameters: [pathId("taskId", "ID task.")],
         get: {
            tags: ["Comments"],
            summary: "Lihat komentar task",
            description:
               "ADMIN dan pemilik project dapat melihat komentar. MEMBER hanya dapat melihat komentar pada task yang ditugaskan kepadanya.",
            security: secured,
            responses: {
               "200": response("Daftar komentar.", {
                  $ref: "#/components/schemas/CommentListResponse",
               }),
               ...errorResponses,
            },
         },
         post: {
            tags: ["Comments"],
            summary: "Buat komentar",
            description: "ADMIN, pemilik project, atau MEMBER yang ditugaskan ke task.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/CreateCommentRequest" },
               "Isi komentar."
            ),
            responses: {
               "201": response("Komentar berhasil dibuat.", {
                  $ref: "#/components/schemas/CommentResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "404": { $ref: "#/components/responses/NotFound" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/comments/{id}": {
         parameters: [pathId("id", "ID komentar.")],
         delete: {
            tags: ["Comments"],
            summary: "Hapus komentar",
            description: "ADMIN dapat menghapus komentar siapa pun; role lain hanya komentar miliknya pada task yang dapat diakses.",
            security: secured,
            responses: {
               "200": response("Komentar berhasil dihapus.", {
                  $ref: "#/components/schemas/CommentResponse",
               }),
               ...errorResponses,
            },
         },
      },
      "/api/categories": {
         get: {
            tags: ["Categories"],
            summary: "Lihat semua kategori",
            security: secured,
            responses: {
               "200": response("Daftar kategori.", {
                  $ref: "#/components/schemas/SuccessCategoryListResponse",
               }),
               ...errorResponses,
            },
         },
         post: {
            tags: ["Categories"],
            summary: "Buat kategori",
            description: "Khusus ADMIN.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/CategoryRequest" },
               "Nama kategori."
            ),
            responses: {
               "201": response("Kategori berhasil dibuat.", {
                  $ref: "#/components/schemas/SuccessCategoryResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "409": { $ref: "#/components/responses/Conflict" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
      },
      "/api/categories/{id}": {
         parameters: [pathId("id", "ID kategori.")],
         get: {
            tags: ["Categories"],
            summary: "Lihat kategori",
            security: secured,
            responses: {
               "200": response("Detail kategori.", {
                  $ref: "#/components/schemas/SuccessCategoryResponse",
               }),
               ...errorResponses,
            },
         },
         put: {
            tags: ["Categories"],
            summary: "Ubah kategori",
            description: "Khusus ADMIN.",
            security: secured,
            requestBody: requestBody(
               { $ref: "#/components/schemas/CategoryRequest" },
               "Nama kategori baru."
            ),
            responses: {
               "200": response("Kategori berhasil diubah.", {
                  $ref: "#/components/schemas/SuccessCategoryResponse",
               }),
               "400": { $ref: "#/components/responses/BadRequest" },
               "401": { $ref: "#/components/responses/Unauthorized" },
               "403": { $ref: "#/components/responses/Forbidden" },
               "404": { $ref: "#/components/responses/NotFound" },
               "409": { $ref: "#/components/responses/Conflict" },
               "500": { $ref: "#/components/responses/InternalServerError" },
            },
         },
         delete: {
            tags: ["Categories"],
            summary: "Hapus kategori",
            description: "Khusus ADMIN.",
            security: secured,
            responses: {
               "200": response("Kategori berhasil dihapus.", {
                  $ref: "#/components/schemas/SuccessCategoryResponse",
               }),
               ...errorResponses,
            },
         },
      },
   },
   components: {
      securitySchemes: {
         bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
         },
      },
      responses: {
         BadRequest: response("Request tidak valid.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
         Unauthorized: response("Autentikasi diperlukan atau token tidak valid.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
         Forbidden: response("Role tidak memiliki izin untuk operasi ini.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
         NotFound: response("Resource tidak ditemukan atau tidak dapat diakses.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
         Conflict: response("Terjadi konflik data.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
         TooManyRequests: response("Batas request terlampaui.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
         InternalServerError: response("Terjadi kesalahan server.", {
            $ref: "#/components/schemas/ErrorResponse",
         }),
      },
      schemas: {
         Id: {
            type: "string",
            pattern: "^[1-9][0-9]*$",
            example: "42",
         },
         IdInput: {
            oneOf: [
               { $ref: "#/components/schemas/Id" },
               { type: "integer", minimum: 1, example: 42 },
            ],
         },
         Role: {
            type: "string",
            enum: ["ADMIN", "PROJECT_OWNER", "MEMBER"],
         },
         User: {
            type: "object",
            properties: {
               id: { $ref: "#/components/schemas/Id" },
               name: { type: "string" },
               email: { type: "string", format: "email" },
               role: { $ref: "#/components/schemas/Role" },
               created_at: { type: "string", format: "date-time" },
            },
         },
         Project: {
            type: "object",
            properties: {
               id: { $ref: "#/components/schemas/Id" },
               user_id: { $ref: "#/components/schemas/Id" },
               name: { type: "string" },
               description: { type: "string", nullable: true },
               created_at: { type: "string", format: "date-time" },
               owner_name: { type: "string" },
            },
         },
         ProjectMember: {
            type: "object",
            properties: {
               id: { $ref: "#/components/schemas/Id" },
               name: { type: "string" },
               email: { type: "string", format: "email" },
               role: { $ref: "#/components/schemas/Role" },
            },
         },
         Task: {
            type: "object",
            properties: {
               id: { $ref: "#/components/schemas/Id" },
               project_id: { $ref: "#/components/schemas/Id" },
               category_id: {
                  allOf: [{ $ref: "#/components/schemas/Id" }],
                  nullable: true,
               },
               title: { type: "string" },
               description: { type: "string", nullable: true },
               status: {
                  type: "string",
                  enum: ["TODO", "IN_PROGRESS", "DONE"],
               },
               priority: {
                  type: "string",
                  enum: ["LOW", "MEDIUM", "HIGH"],
               },
               due_date: { type: "string", format: "date", nullable: true },
               created_at: { type: "string", format: "date-time" },
               project_name: { type: "string" },
               category_name: { type: "string", nullable: true },
            },
         },
         Assignee: {
            type: "object",
            properties: {
               task_id: { $ref: "#/components/schemas/Id" },
               user_id: { $ref: "#/components/schemas/Id" },
               assigned_at: { type: "string", format: "date-time" },
               user_name: { type: "string" },
               user_email: { type: "string", format: "email" },
            },
         },
         Comment: {
            type: "object",
            properties: {
               id: { $ref: "#/components/schemas/Id" },
               task_id: { $ref: "#/components/schemas/Id" },
               user_id: { $ref: "#/components/schemas/Id" },
               comment: { type: "string" },
               created_at: { type: "string", format: "date-time" },
               user_name: { type: "string" },
            },
         },
         Category: {
            type: "object",
            properties: {
               id: { $ref: "#/components/schemas/Id" },
               name: { type: "string" },
            },
         },
         RegisterRequest: {
            type: "object",
            required: ["name", "email", "password"],
            properties: {
               name: { type: "string", maxLength: 100 },
               email: { type: "string", format: "email" },
               password: { type: "string", minLength: 8 },
            },
         },
         LoginRequest: {
            type: "object",
            required: ["email", "password"],
            properties: {
               email: { type: "string", format: "email" },
               password: { type: "string", minLength: 1 },
            },
         },
         ProfileRequest: {
            type: "object",
            required: ["name", "email"],
            properties: {
               name: { type: "string", minLength: 1, maxLength: 100 },
               email: { type: "string", format: "email" },
            },
         },
         CreateUserRequest: {
            type: "object",
            required: ["name", "email", "password"],
            properties: {
               name: { type: "string", minLength: 1, maxLength: 100 },
               email: { type: "string", format: "email" },
               password: { type: "string", minLength: 8 },
               role: {
                  allOf: [{ $ref: "#/components/schemas/Role" }],
                  default: "MEMBER",
               },
            },
         },
         UpdateRoleRequest: {
            type: "object",
            required: ["role"],
            properties: {
               role: { $ref: "#/components/schemas/Role" },
            },
         },
         ProjectRequest: {
            type: "object",
            required: ["name"],
            properties: {
               name: { type: "string", minLength: 1 },
               description: { type: "string", nullable: true },
            },
         },
         CreateTaskRequest: {
            type: "object",
            required: ["project_id", "title"],
            properties: {
               project_id: { $ref: "#/components/schemas/IdInput" },
               category_id: {
                  allOf: [{ $ref: "#/components/schemas/IdInput" }],
                  nullable: true,
               },
               title: { type: "string", minLength: 1 },
               description: { type: "string", nullable: true },
               status: {
                  type: "string",
                  enum: ["TODO", "IN_PROGRESS", "DONE"],
                  default: "TODO",
               },
               priority: {
                  type: "string",
                  enum: ["LOW", "MEDIUM", "HIGH"],
                  default: "MEDIUM",
               },
               due_date: { type: "string", format: "date", nullable: true },
            },
         },
         UpdateTaskRequest: {
            type: "object",
            required: ["project_id", "title", "status", "priority"],
            properties: {
               project_id: { $ref: "#/components/schemas/IdInput" },
               category_id: {
                  allOf: [{ $ref: "#/components/schemas/IdInput" }],
                  nullable: true,
               },
               title: { type: "string", minLength: 1 },
               description: { type: "string", nullable: true },
               status: {
                  type: "string",
                  enum: ["TODO", "IN_PROGRESS", "DONE"],
               },
               priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] },
               due_date: { type: "string", format: "date", nullable: true },
            },
         },
         UpdateTaskStatusRequest: {
            type: "object",
            required: ["status"],
            properties: {
               status: {
                  type: "string",
                  enum: ["TODO", "IN_PROGRESS", "DONE"],
               },
            },
         },
         CreateAssigneeRequest: {
            type: "object",
            required: ["user_id"],
            properties: {
               user_id: { $ref: "#/components/schemas/IdInput" },
            },
         },
         CreateCommentRequest: {
            type: "object",
            required: ["comment"],
            properties: {
               comment: { type: "string", minLength: 1 },
            },
         },
         CategoryRequest: {
            type: "object",
            required: ["name"],
            properties: {
               name: { type: "string", minLength: 1 },
            },
         },
         MessageResponse: {
            type: "object",
            properties: { message: { type: "string" } },
         },
         EntityResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: { $ref: "#/components/schemas/User" },
            },
         },
         LoginResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               token: { type: "string" },
               user: { $ref: "#/components/schemas/User" },
            },
         },
         SuccessUserResponse: {
            type: "object",
            properties: {
               success: { type: "boolean" },
               message: { type: "string" },
               data: { $ref: "#/components/schemas/User" },
            },
         },
         SuccessUserListResponse: {
            type: "object",
            properties: {
               success: { type: "boolean" },
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/User" },
               },
            },
         },
         ProjectResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: { $ref: "#/components/schemas/Project" },
            },
         },
         ProjectListResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Project" },
               },
            },
         },
         ProjectMemberListResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ProjectMember" },
               },
            },
         },
         TaskResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: { $ref: "#/components/schemas/Task" },
            },
         },
         TaskListResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Task" },
               },
            },
         },
         AssigneeResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: { $ref: "#/components/schemas/Assignee" },
            },
         },
         AssigneeListResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Assignee" },
               },
            },
         },
         CommentResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: { $ref: "#/components/schemas/Comment" },
            },
         },
         CommentListResponse: {
            type: "object",
            properties: {
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Comment" },
               },
            },
         },
         SuccessCategoryResponse: {
            type: "object",
            properties: {
               success: { type: "boolean" },
               message: { type: "string" },
               data: { $ref: "#/components/schemas/Category" },
            },
         },
         SuccessCategoryListResponse: {
            type: "object",
            properties: {
               success: { type: "boolean" },
               message: { type: "string" },
               data: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Category" },
               },
            },
         },
         ErrorResponse: {
            type: "object",
            properties: {
               status: { type: "string", enum: ["fail", "error"] },
               success: { type: "boolean" },
               message: { type: "string" },
               errors: {
                  type: "array",
                  items: {
                     type: "object",
                     properties: {
                        field: { type: "string" },
                        message: { type: "string" },
                     },
                  },
               },
            },
         },
      },
   },
};

export default openApiSpec;
