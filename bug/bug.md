bt`.`remainingAmount`, `Debt`.`dueDate`, `Debt`.`status`, `Debt`.`notes`, `Debt`.`createdAt`, `Debt`.`updatedAt` FROM `Debt` WHERE `Debt`.`userId` = ? ORDER BY `Debt`.`createdAt` DESC
 GET /api/finance/debts 200 in 2117ms
 ✓ Compiled /api/auth/sessions in 2.3s
prisma:query SELECT `Holding`.`id`, `Holding`.`userId`, `Holding`.`name`, `Holding`.`type`, `Holding`.`quantity`, `Holding`.`averagePrice`, `Holding`.`currentPrice`, `Holding`.`notes`, `Holding`.`createdAt`, `Holding`.`updatedAt` FROM `Holding` WHERE `Holding`.`userId` = ? ORDER BY `Holding`.`createdAt` DESC
 GET /api/finance/holdings 200 in 2258ms
prisma:query SELECT `Goal`.`id`, `Goal`.`userId`, `Goal`.`title`, `Goal`.`description`, `Goal`.`category`, `Goal`.`targetValue`, `Goal`.`currentValue`, `Goal`.`targetDate`, `Goal`.`status`, `Goal`.`createdAt`, `Goal`.`updatedAt` FROM `Goal` WHERE `Goal`.`userId` = ? ORDER BY `Goal`.`createdAt` DESC
prisma:query SELECT `GoalMilestone`.`id`, `GoalMilestone`.`goalId`, `GoalMilestone`.`title`, `GoalMilestone`.`description`, `GoalMilestone`.`isCompleted`, `GoalMilestone`.`completedAt`, `GoalMilestone`.`order`, `GoalMilestone`.`createdAt`, `GoalMilestone`.`updatedAt` FROM `GoalMilestone` WHERE `GoalMilestone`.`goalId` IN (NULL) ORDER BY `GoalMilestone`.`order` ASC
 GET /api/goals 200 in 2583ms
 GET /api/roadmap 200 in 2578ms
prisma:query SELECT `Account`.`id`, `Account`.`userId`, `Account`.`name`, `Account`.`type`, `Account`.`balance`, `Account`.`currency`, `Account`.`color`, `Account`.`icon`, `Account`.`isArchived`, `Account`.`createdAt`, `Account`.`updatedAt` FROM `Account` WHERE (`Account`.`userId` = ? AND `Account`.`isArchived` = ?) ORDER BY `Account`.`createdAt` DESC
 GET /api/finance/accounts 200 in 2628ms
prisma:query SELECT `Wishlist`.`id`, `Wishlist`.`userId`, `Wishlist`.`title`, `Wishlist`.`description`, `Wishlist`.`targetPrice`, `Wishlist`.`currentPrice`, `Wishlist`.`savedAmount`, `Wishlist`.`priority`, `Wishlist`.`status`, `Wishlist`.`purchaseTargetDate`, `Wishlist`.`storeName`, `Wishlist`.`storeType`, `Wishlist`.`storeLocation`, `Wishlist`.`notes`, `Wishlist`.`createdAt`, `Wishlist`.`updatedAt` FROM `Wishlist` WHERE `Wishlist`.`userId` = ? ORDER BY `Wishlist`.`createdAt` DESC
prisma:query SELECT `Survey`.`id`, `Survey`.`title`, `Survey`.`description`, `Survey`.`isActive`, `Survey`.`startDate`, `Survey`.`endDate`, `Survey`.`createdAt`, `Survey`.`updatedAt` FROM `Survey` WHERE 1=1 ORDER BY `Survey`.`createdAt` DESC
prisma:query SELECT `Testimonial`.`id`, `Testimonial`.`userId`, `Testimonial`.`message`, `Testimonial`.`rating`, `Testimonial`.`socialLink`, `Testimonial`.`status`, `Testimonial`.`createdAt`, `Testimonial`.`updatedAt` FROM `Testimonial` WHERE 1=1 ORDER BY `Testimonial`.`createdAt` DESC
prisma:query SELECT COUNT(*) AS `_count$_all` FROM (SELECT `Campaign`.`id` FROM `Campaign` WHERE 1=1) AS `sub`
prisma:query SELECT `WishlistLink`.`id`, `WishlistLink`.`wishlistId`, `WishlistLink`.`platform`, `WishlistLink`.`url`, `WishlistLink`.`createdAt`, `WishlistLink`.`updatedAt` FROM `WishlistLink` WHERE `WishlistLink`.`wishlistId` IN (NULL)
 GET /api/wishlist 200 in 2636ms
prisma:query SELECT `User`.`id`, `User`.`username`, `User`.`name`, `User`.`avatar` FROM `User` WHERE `User`.`id` IN (NULL)
 GET /api/testimonials 200 in 2638ms
prisma:query SELECT `SurveyQuestion`.`id`, `SurveyQuestion`.`surveyId`, `SurveyQuestion`.`question`, `SurveyQuestion`.`type`, `SurveyQuestion`.`required`, `SurveyQuestion`.`sortOrder`, `SurveyQuestion`.`createdAt`, `SurveyQuestion`.`updatedAt` FROM `SurveyQuestion` WHERE `SurveyQuestion`.`surveyId` IN (NULL) ORDER BY `SurveyQuestion`.`sortOrder` ASC
 GET /api/surveys 200 in 2772ms
prisma:query -- Implicit "ROLLBACK" query via underlying driver
prisma:error 
Invalid `this.modelDelegate.create()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49

  301 }
  302 async create(data) {
  303     const start = Date.now();
→ 304     const result = await this.modelDelegate.create(
The provided value for the column is too long for the column's type. Column: name
Error seeding campaigns: Error [PrismaClientKnownRequestError]: 
Invalid `this.modelDelegate.create()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49

  301 }
  302 async create(data) {
  303     const start = Date.now();
→ 304     const result = await this.modelDelegate.create(
The provided value for the column is too long for the column's type. Column: name
    at <unknown> (src/server/shared/lib/BaseRepository.ts:73:45)
    at async CampaignRepository.create (src/server/shared/lib/BaseRepository.ts:73:20)
    at async CampaignRepository.create (src/server/admin/campaigns/CampaignRepository.ts:138:20)
    at async CampaignRepository.checkAndSeed (src/server/admin/campaigns/CampaignRepository.ts:53:11)
    at async CampaignRepository.findMany (src/server/admin/campaigns/CampaignRepository.ts:188:5)
    at async GET (src/app/api/(user)/campaigns/route.ts:13:23)
  71 |   async create(data: CreateInput): Promise<T> {
  72 |     const start = Date.now();
> 73 |     const result = await this.modelDelegate.create({ data });
     |                                             ^
  74 |     logger.info('DB', `${this.modelName}.create`, {
  75 |       duration: `${Date.now() - start}ms`,
  76 |       id: (result as any)?.id, {
  code: 'P2000',
  meta: [Object],
  clientVersion: '7.8.0'
}
prisma:query SELECT `Campaign`.`id`, `Campaign`.`name`, `Campaign`.`type`, `Campaign`.`isActive`, `Campaign`.`startDate`, `Campaign`.`endDate`, `Campaign`.`targetAudience`, `Campaign`.`createdAt`, `Campaign`.`updatedAt` FROM `Campaign` WHERE 1=1 ORDER BY `Campaign`.`createdAt` DESC
[NEXAI][2026-06-29T09:23:25.057Z][INFO][DB] Campaign.findMany | data={"duration":"18ms","count":0,"args":{"orderBy":{"createdAt":"desc"}}}
 GET /api/campaigns 200 in 2843ms
[NEXAI][2026-06-29T09:23:27.533Z][INFO][HTTP] GET /assets/logonexai.webp | data={"requestId":"304efa88-0780-4157-b57f-dec098114f7e","userAgent":"","referer":""}
[NEXAI][2026-06-29T09:24:09.000Z][INFO][HTTP] POST /api/campaigns | data={"requestId":"fca0dec0-1317-4dfe-a405-d04ac1fa94ed","userAgent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)","referer":"https://musical-space-eureka-56rw49qjpw6h7p74-3000.app.github.dev/admin?tab=campaigns"}
prisma:query -- Implicit "ROLLBACK" query via underlying driver
prisma:error 
Invalid `this.modelDelegate.create()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49

  301 }
  302 async create(data) {
  303     const start = Date.now();
→ 304     const result = await this.modelDelegate.create(
The provided value for the column is too long for the column's type. Column: name
[NEXAI][2026-06-29T09:24:09.330Z][ERROR][API] 500 
Invalid `this.modelDelegate.create()` invocation in
/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49

  301 }
  302 async create(data) {
  303     const start = Date.now();
→ 304     const result = await this.modelDelegate.create(
The provided value for the column is too long for the column's type. Column: name | data={"error":{"name":"PrismaClientKnownRequestError","message":"\nInvalid `this.modelDelegate.create()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49\n\n  301 }\n  302 async create(data) {\n  303     const start = Date.now();\n→ 304     const result = await this.modelDelegate.create(\nThe provided value for the column is too long for the column's type. Column: name","stack":"PrismaClientKnownRequestError: \nInvalid `this.modelDelegate.create()` invocation in\n/workspaces/wallet/.next/server/chunks/[root-of-the-server]__954e51ac._.js:304:49\n\n  301 }\n  302 async create(data) {\n  303     const start = Date.now();\n→ 304     const result = await this.modelDelegate.create(\nThe "}}
 POST /api/campaigns 500 in 329ms