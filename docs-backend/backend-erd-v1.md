# NEXAI Conceptual ERD Design v1.0

This document defines the database entity relationship design for the NEXAI OS backend database. It includes all schemas required to support both individual workspaces, admin capabilities, security settings, campaigns, testimonials, and financial assets.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    %% Auth & User Domain
    User ||--o{ Device : "has"
    User ||--o{ LoginHistory : "logs"
    User ||--o{ Session : "owns"
    User ||--o{ Task : "manages"
    User ||--o{ Project : "manages"
    User ||--o{ Goal : "strives_for"
    User ||--o{ Trip : "plans"
    User ||--o{ WishlistItem : "wishes"
    User ||--o{ Account : "owns"
    User ||--o{ Holding : "holds"
    User ||--o{ Debt : "owes"
    User ||--o{ SurveySubmission : "submits"
    User ||--o{ RoadmapVote : "votes"
    User ||--o{ Testimonial : "provides"
    User ||--o{ Notification : "receives"
    User ||--o{ ReminderLog : "receives_reminders"
    User ||--o{ UserCampaignInteraction : "interacts_with"

    User {
        string id PK
        string email UK
        string name
        string username UK
        string password_hash
        string bio
        string avatar
        string plan "Enum: FREE, PRO, LIFETIME, ENTERPRISE"
        string status "Enum: ACTIVE, EXPIRED, TRIAL, LIFETIME, SUSPENDED"
        datetime joined_at
        datetime updated_at
    }

    Device {
        string id PK
        string deviceName
        string location
        datetime lastActive
        boolean isCurrent
        string userId FK
    }

    LoginHistory {
        string id PK
        datetime timestamp
        string ipAddress
        string location
        string device
        string status "Enum: Success, Failed"
        string userId FK
    }

    Session {
        string id PK
        string device
        string location
        string ipAddress
        datetime startedAt
        string userId FK
    }

    %% Tasks & Projects Domain
    Project ||--o{ Task : "contains"
    Project {
        string id PK
        string title
        string description
        float progress
        string status "Enum: PLANNING, ACTIVE, COMPLETED, ON_HOLD"
        string color
        string userId FK
    }

    Task {
        string id PK
        string title
        string description
        string priority "Enum: HIGH, MEDIUM, LOW"
        string status "Enum: Backlog, Todo, In_Progress, Review, Done"
        datetime dueDate
        string labels "JSON Array of tags"
        string projectId FK "Nullable"
        string userId FK
    }

    %% Goals Domain
    Goal ||--o{ GoalMilestone : "contains"
    Goal {
        string id PK
        string name
        float targetAmount
        float currentAmount
        datetime deadline
        string icon
        string color
        string category "Enum: FINANCIAL, CAREER, EDUCATION, PROJECT, LIFE"
        string notes
        string syncType "Enum: ACCOUNT, TRIP, WISHLIST"
        string syncId
        string imageUrl
        string quote
        string userId FK
    }

    GoalMilestone {
        string id PK
        string title
        boolean completed
        string goalId FK
    }

    %% Travel Domain
    Trip ||--o{ TravelChecklistItem : "has"
    Trip ||--o{ TravelResearchItem : "has"
    Trip ||--o{ TravelAgendaItem : "has"
    Trip ||--o{ TravelKnowledgeItem : "has"
    Trip ||--o{ Goal : "linked_to"

    Trip {
        string id PK
        string name
        float budget
        float spent
        float savings
        string status "Enum: Planning, Saving, Ready, Active, Completed, Archived"
        datetime startDate
        datetime endDate
        string destination
        string goalId FK "Nullable"
        string userId FK
    }

    TravelChecklistItem {
        string id PK
        string name
        string category "Enum: Pakaian, Dokumen, Elektronik, Mandi_Kosmetik, Obat_Obatan, Perlengkapan, Lain_Lain"
        float estimatedCost
        string status "Enum: Pending, Done"
        string notes
        string referenceLinks
        string tripId FK
    }

    TravelResearchItem {
        string id PK
        string category "Enum: Transport, Hotel, Food, Tourism, Rental_Vehicle, Emergency"
        string vendor
        float price
        datetime researchDate
        string referenceUrl
        string notes
        string departurePoint
        string arrivalPoint
        string tripId FK
    }

    TravelAgendaItem {
        string id PK
        int day
        string startTime
        string endTime
        string activity
        string location
        string notes
        string tripId FK
    }

    TravelKnowledgeItem {
        string id PK
        string category "Enum: Hotel, Transport, Food, Tourism, Experience"
        string title
        int rating
        string notes
        string tripId FK
    }

    %% Wishlist Domain
    WishlistItem ||--o{ WishlistLink : "has"
    WishlistItem {
        string id PK
        string name
        string category
        float estimatedPrice
        float currentPrice
        string notes
        boolean isPurchased
        string userId FK
    }

    WishlistLink {
        string id PK
        string name
        string url
        string wishlistItemId FK
    }

    %% Finance Domain
    Account ||--o{ Transaction : "records"
    Account {
        string id PK
        string name
        string type "Enum: PHYSICAL_CASH, DIGITAL_BALANCE, DIGITAL_SAVINGS, CRYPTO, US_STOCK"
        float balance
        string institution
        string color
        string icon
        string userId FK
    }

    Transaction {
        string id PK
        string category
        string title
        float amount
        string type "Enum: INCOME, EXPENSE, TRANSFER"
        datetime date
        string notes
        string accountId FK
    }

    Holding {
        string id PK
        string symbol
        string name
        string assetType "Enum: CRYPTO, US_STOCK, GOLD"
        float quantity
        float averageBuyPrice
        float currentPrice
        string userId FK
    }

    Debt {
        string id PK
        string type "Enum: HUTANG, PIUTANG"
        string name
        float amount
        float remainingAmount
        string description
        datetime date
        datetime dueDate
        datetime paidDate
        string status "Enum: ACTIVE, PAID"
        string notes
        string accountId FK "Nullable"
        string userId FK
    }

    %% Feedback System
    SurveyCampaign ||--o{ SurveyQuestion : "contains"
    SurveyCampaign ||--o{ SurveySubmission : "receives"
    SurveySubmission ||--o{ SurveyAnswer : "has"

    SurveyCampaign {
        string id PK
        string title
        string description
        datetime startDate
        datetime endDate
        string status "Enum: DRAFT, ACTIVE, CLOSED, ARCHIVED"
        datetime createdAt
    }

    SurveyQuestion {
        string id PK
        string question
        string type "Enum: rating, single_choice, multiple_choice, text, textarea, yes_no"
        string options "JSON String Array"
        int order
        string campaignId FK
    }

    SurveySubmission {
        string id PK
        datetime submittedAt
        string appVersion
        string campaignId FK
        string userId FK
    }

    SurveyAnswer {
        string id PK
        string questionId FK
        string question
        string type "Enum: rating, single_choice, multiple_choice, text, textarea, yes_no"
        string answer "JSON encoded value"
        string submissionId FK
    }

    RoadmapFeature ||--o{ RoadmapVote : "receives"
    RoadmapFeature {
        string id PK
        string title
        string description
        string status "Enum: PROPOSED, IN_DEVELOPMENT, COMPLETED"
        datetime createdAt
    }

    RoadmapVote {
        string id PK
        string interest "Enum: INTERESTED, NOT_INTERESTED"
        string roadmapFeatureId FK
        string userId FK
    }

    %% Testimonial & Social Proof System
    Testimonial ||--o{ SocialMediaProfile : "displays"
    Testimonial ||--o{ IdentityPreferences : "applies"

    Testimonial {
        string id PK
        string displayName
        string username
        string avatar
        string title
        string content
        int rating
        string category "Enum: Finance, Goals, Travel, Tasks, Projects, Wishlist, Teams, General_Experience"
        string status "Enum: DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, PUBLISHED, ARCHIVED"
        boolean isFeatured
        boolean isSuccessStory
        string moderationNote
        datetime submittedAt
        datetime updatedAt
        datetime publishedAt
        string userId FK
    }

    SocialMediaProfile {
        string id PK
        string platform "Enum: Instagram, LinkedIn, GitHub, X, TikTok, Website, Portfolio"
        string username
        string url
        string testimonialId FK
    }

    IdentityPreferences {
        string id PK
        boolean showFullName
        boolean showUsernameOnly
        boolean hideSocialMedia
        boolean showProfilePhoto
        boolean allowPublicDisplay
        string testimonialId FK
    }

    %% Notification System
    Notification {
        string id PK
        string category "Enum: TASK, GOAL, TEAM, FINANCE, AI, TRAVEL"
        string title
        string description
        datetime time
        boolean unread
        string userId FK
    }

    %% Campaigns & Engagement System
    Campaign ||--o{ CampaignAnalytics : "has"
    Campaign ||--o{ ReminderLog : "generates"
    Campaign ||--o{ UserCampaignInteraction : "tracks"

    Campaign {
        string id PK
        string type "Enum: FEEDBACK, TESTIMONIAL, ROADMAP_VOTING, FUTURE"
        string title
        string description
        string status "Enum: DRAFT, ACTIVE, SCHEDULED, COMPLETED, ARCHIVED"
        int priority
        string audience "Enum: ALL_USERS, NEW_USERS, ACTIVE_USERS, FREE_USERS, PRO_USERS, USERS_WITH_GOALS, USERS_WITH_TRAVEL, USERS_WITH_AI_USAGE, USERS_WITHOUT_TESTIMONIAL"
        string frequency "Enum: IMMEDIATELY, AFTER_3_DAYS, AFTER_7_DAYS, AFTER_14_DAYS, CUSTOM"
        int customDays
        datetime startsAt
        datetime endsAt
        string link
        string resubmissionPolicy "Enum: DISABLED, ALLOWED, FORCED"
        boolean reminderEnabled
        string reminderTime1
        string reminderTime2
        datetime createdAt
        datetime updatedAt
    }

    CampaignAnalytics {
        string id PK
        int views
        int started
        int completed
        int remindLater
        int dismissed
        int reminderSent
        int reminderViewed
        int reminderClicked
        string campaignId FK
    }

    ReminderLog {
        string id PK
        string action "Enum: SENT, VIEWED, CLICKED, DISMISSED"
        datetime timestamp
        string campaignId FK
        string userId FK
    }

    UserCampaignInteraction {
        string id PK
        string status "Enum: PENDING, REMIND_LATER, COMPLETED, DISMISSED"
        datetime remindedAt
        datetime completedAt
        datetime dismissedAt
        string campaignId FK
        string userId FK
    }

    %% System Admin Logs & Configuration
    ProductConfig {
        string key PK
        string value "JSON String"
    }

    AdminActivityLog {
        string id PK
        string action
        string details
        datetime timestamp
    }
```
