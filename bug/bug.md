prisma:query SELECT COUNT(*) AS `_count$_all` FROM (SELECT `Transaction`.`id` FROM `Transaction` WHERE `Transaction`.`userId` = ?) AS `sub`
prisma:query SELECT `Testimonial`.`id`, `Testimonial`.`userId`, `Testimonial`.`message`, `Testimonial`.`rating`, `Testimonial`.`socialLink`, `Testimonial`.`status`, `Testimonial`.`createdAt`, `Testimonial`.`updatedAt` FROM `Testimonial` WHERE 1=1 ORDER BY `Testimonial`.`createdAt` DESC
prisma:query SELECT `TripChecklist`.`id`, `TripChecklist`.`tripId`, `TripChecklist`.`title`, `TripChecklist`.`category`, `TripChecklist`.`isCompleted`, `TripChecklist`.`notes`, `TripChecklist`.`createdAt`, `TripChecklist`.`updatedAt` FROM `TripChecklist` WHERE `TripChecklist`.`tripId` IN (NULL)
prisma:query SELECT `TripAgenda`.`id`, `TripAgenda`.`tripId`, `TripAgenda`.`title`, `TripAgenda`.`description`, `TripAgenda`.`location`, `TripAgenda`.`agendaDate`, `TripAgenda`.`startTime`, `TripAgenda`.`endTime`, `TripAgenda`.`notes`, `TripAgenda`.`createdAt`, `TripAgenda`.`updatedAt` FROM `TripAgenda` WHERE `TripAgenda`.`tripId` IN (NULL) ORDER BY `TripAgenda`.`agendaDate` ASC
prisma:query SELECT `Account`.`id`, `Account`.`name`, `Account`.`color`, `Account`.`icon` FROM `Account` WHERE `Account`.`id` IN (NULL)
 GET /api/finance/transactions?limit=100 200 in 1186ms
prisma:query SELECT `Survey`.`id`, `Survey`.`title`, `Survey`.`description`, `Survey`.`isActive`, `Survey`.`startDate`, `Survey`.`endDate`, `Survey`.`createdAt`, `Survey`.`updatedAt` FROM `Survey` WHERE 1=1 ORDER BY `Survey`.`createdAt` DESC
prisma:query SELECT COUNT(*) AS `_count$_all` FROM (SELECT `Campaign`.`id` FROM `Campaign` WHERE 1=1) AS `sub`
prisma:query SELECT `TripReview`.`id`, `TripReview`.`tripId`, `TripReview`.`rating`, `TripReview`.`review`, `TripReview`.`totalSpent`, `TripReview`.`lessonsLearned`, `TripReview`.`createdAt`, `TripReview`.`updatedAt` FROM `TripReview` WHERE `TripReview`.`tripId` IN (NULL)
prisma:query SELECT `Debt`.`id`, `Debt`.`userId`, `Debt`.`name`, `Debt`.`type`, `Debt`.`amount`, `Debt`.`remainingAmount`, `Debt`.`dueDate`, `Debt`.`status`, `Debt`.`notes`, `Debt`.`createdAt`, `Debt`.`updatedAt` FROM `Debt` WHERE `Debt`.`userId` = ? ORDER BY `Debt`.`createdAt` DESC
 GET /api/finance/debts 200 in 1191ms
prisma:query SELECT `Project`.`id`, `Project`.`name` FROM `Project` WHERE `Project`.`id` IN (NULL)
prisma:query SELECT `TaskLabel`.`id`, `TaskLabel`.`name`, `TaskLabel`.`color`, `t0`.`A` AS `TaskLabelRelation@Task` FROM `TaskLabel` INNER JOIN `_TaskLabelRelation` AS `t0` ON `t0`.`B` = `TaskLabel`.`id` WHERE (1=1 AND `t0`.`A` IN (NULL))
 GET /api/tasks?limit=200 200 in 1193ms
prisma:query SELECT `GoalMilestone`.`id`, `GoalMilestone`.`goalId`, `GoalMilestone`.`title`, `GoalMilestone`.`description`, `GoalMilestone`.`isCompleted`, `GoalMilestone`.`completedAt`, `GoalMilestone`.`order`, `GoalMilestone`.`createdAt`, `GoalMilestone`.`updatedAt` FROM `GoalMilestone` WHERE `GoalMilestone`.`goalId` IN (NULL) ORDER BY `GoalMilestone`.`order` ASC
 GET /api/goals 200 in 1195ms
prisma:query SELECT `User`.`id`, `User`.`username`, `User`.`name`, `User`.`avatar` FROM `User` WHERE `User`.`id` IN (NULL)
 GET /api/testimonials 200 in 1195ms
prisma:query SELECT `TeamMember`.`id`, `TeamMember`.`teamId`, `TeamMember`.`userId`, `TeamMember`.`role`, `TeamMember`.`joinedAt`, `TeamMember`.`createdAt`, `TeamMember`.`updatedAt` FROM `TeamMember` WHERE `TeamMember`.`teamId` IN (NULL)
prisma:query SELECT `TripResearch`.`id`, `TripResearch`.`tripId`, `TripResearch`.`title`, `TripResearch`.`type`, `TripResearch`.`provider`, `TripResearch`.`price`, `TripResearch`.`url`, `TripResearch`.`notes`, `TripResearch`.`createdAt`, `TripResearch`.`updatedAt` FROM `TripResearch` WHERE `TripResearch`.`tripId` IN (NULL)
 GET /api/trips 200 in 1199ms
prisma:query SELECT `SurveyQuestion`.`id`, `SurveyQuestion`.`surveyId`, `SurveyQuestion`.`question`, `SurveyQuestion`.`type`, `SurveyQuestion`.`required`, `SurveyQuestion`.`sortOrder`, `SurveyQuestion`.`createdAt`, `SurveyQuestion`.`updatedAt` FROM `SurveyQuestion` WHERE `SurveyQuestion`.`surveyId` IN (NULL) ORDER BY `SurveyQuestion`.`sortOrder` ASC
 GET /api/surveys 200 in 1200ms
prisma:query SELECT `TeamMember`.`id`, `TeamMember`.`teamId`, `TeamMember`.`userId`, `TeamMember`.`role`, `TeamMember`.`joinedAt`, `TeamMember`.`createdAt`, `TeamMember`.`updatedAt` FROM `TeamMember` WHERE `TeamMember`.`userId` = ?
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
prisma:query SELECT `Team`.`id`, `Team`.`ownerId`, `Team`.`name`, `Team`.`description`, `Team`.`inviteCode`, `Team`.`isActive`, `Team`.`createdAt`, `Team`.`updatedAt` FROM `Team` WHERE `Team`.`id` IN (NULL)
 GET /api/teams 200 in 1351ms
prisma:query SELECT `Campaign`.`id`, `Campaign`.`name`, `Campaign`.`type`, `Campaign`.`isActive`, `Campaign`.`startDate`, `Campaign`.`endDate`, `Campaign`.`targetAudience`, `Campaign`.`createdAt`, `Campaign`.`updatedAt` FROM `Campaign` WHERE 1=1 ORDER BY `Campaign`.`createdAt` DESC
[NEXAI][2026-06-29T08:43:30.031Z][INFO][DB] Campaign.findMany | data={"duration":"15ms","count":0,"args":{"orderBy":{"createdAt":"desc"}}}
 GET /api/campaigns 200 in 1352ms
