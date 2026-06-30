  498     userId
  499 };
  500 if (type) where.type = type;
→ 501 return this.prisma.category.findMany(
The table `Category` does not exist in the current database. | data={"error":{"name":"PrismaClientKnownRequestError","message":"\nInvalid `this.prisma.category.findMany()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__cee1df98._.js:501:37\n\n  498     userId\n  499 };\n  500 if (type) where.type = type;\n→ 501 return this.prisma.category.findMany(\nThe table `Category` does not exist in the current database.","stack":"PrismaClientKnownRequestError: \nInvalid `this.prisma.category.findMany()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__cee1df98._.js:501:37\n\n  498     userId\n  499 };\n  500 if (type) where.type = type;\n→ 501 return this.prisma.category.findMany(\nThe table `Category` doe"}}
 GET /api/finance/categories?type=EXPENSE 500 in 690ms
[NEXAI][2026-06-30T11:29:49.815Z][INFO][HTTP] GET /api/finance/categories?type=EXPENSE | data={"requestId":"49064478-5b82-49f1-9626-37dba8b426fc","userAgent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)","referer":"https://musical-space-eureka-56rw49qjpw6h7p74-3000.app.github.dev/pengeluaran"}
prisma:error 
Invalid `this.prisma.category.findMany()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__cee1df98._.js:501:37

  498     userId
  499 };
  500 if (type) where.type = type;
→ 501 return this.prisma.category.findMany(
The table `Category` does not exist in the current database.
[NEXAI][2026-06-30T11:29:50.158Z][ERROR][API] 500 
Invalid `this.prisma.category.findMany()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__cee1df98._.js:501:37

  498     userId
  499 };
  500 if (type) where.type = type;
→ 501 return this.prisma.category.findMany(
The table `Category` does not exist in the current database. | data={"error":{"name":"PrismaClientKnownRequestError","message":"\nInvalid `this.prisma.category.findMany()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__cee1df98._.js:501:37\n\n  498     userId\n  499 };\n  500 if (type) where.type = type;\n→ 501 return this.prisma.category.findMany(\nThe table `Category` does not exist in the current database.","stack":"PrismaClientKnownRequestError: \nInvalid `this.prisma.category.findMany()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__cee1df98._.js:501:37\n\n  498     userId\n  499 };\n  500 if (type) where.type = type;\n→ 501 return this.prisma.category.findMany(\nThe table `Category` doe"}}
 GET /api/finance/categories?type=EXPENSE 500 in 343ms
[NEXAI][2026-06-30T11:31:13.908Z][INFO][HTTP] POST /api/finance/categories | data={"requestId":"b3e48e4f-b730-4bd9-807a-773aa7d855be","userAgent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)","referer":"https://musical-space-eureka-56rw49qjpw6h7p74-3000.app.github.dev/pengeluaran"}
prisma:query -- Implicit "ROLLBACK" query via underlying driver
prisma:error 
Invalid `this.modelDelegate.create()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49

  301 }
  302 async create(data) {
  303     const start = Date.now();
→ 304     const result = await this.modelDelegate.create(
The table `Category` does not exist in the current database.
[NEXAI][2026-06-30T11:31:14.250Z][ERROR][API] 500 
Invalid `this.modelDelegate.create()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49

  301 }
  302 async create(data) {
  303     const start = Date.now();
→ 304     const result = await this.modelDelegate.create(
The table `Category` does not exist in the current database. | data={"error":{"name":"PrismaClientKnownRequestError","message":"\nInvalid `this.modelDelegate.create()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49\n\n  301 }\n  302 async create(data) {\n  303     const start = Date.now();\n→ 304     const result = await this.modelDelegate.create(\nThe table `Category` does not exist in the current database.","stack":"PrismaClientKnownRequestError: \nInvalid `this.modelDelegate.create()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49\n\n  301 }\n  302 async create(data) {\n  303     const start = Date.now();\n→ 304     const result = await this.modelDelegate.create(\nThe "}}
 POST /api/finance/categories 500 in 340ms