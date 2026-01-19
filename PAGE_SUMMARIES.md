# Care Coordination App - Page Summaries

This document provides a comprehensive overview of each page in the care coordination app, focusing on the relevant information and data that will help determine what content to show in the dashboard.

---

## 1. Agenda (Calendar) Page

**Location:** `/agenda`

### Purpose
The Agenda page is a calendar management system for scheduling and tracking appointments, evaluations, intakes, meetings, and home visits (huisbezoeken) for the care coordination workflow.

### Key Features

#### Calendar Views
- **Month View**: Traditional monthly calendar showing all events
- **Week View**: Weekly breakdown with hourly slots
- **Day View**: Detailed single day view with hourly scheduling
- Navigation between months/weeks/days with previous/next buttons
- "Today" button to quickly jump to current date

#### Event Types (with color coding)
1. **Evaluatie (Evaluations)** - Purple
   - Half-yearly or quarterly client evaluations
   - Example: "Evaluatie: Jan de Vries"

2. **Intake** - Blue
   - First meetings and intake conversations with new clients
   - Example: "Intake: Sophie Bakker"

3. **Overleg (Meetings)** - Amber
   - Team meetings and internal discussions
   - Example: "Team Overleg"

4. **Huisbezoek (Home Visits)** - Emerald
   - Regular home visits to clients
   - Example: "Huisbezoek: Emma Mulder"

5. **Overig (Other)** - Gray
   - General events and miscellaneous items

#### Event Management Capabilities

**Create New Events:**
- **Afspraak (Appointment)**: Full appointment creation with:
  - Title (required)
  - Start time (required)
  - End time (required)
  - Location (optional)
  - Type: General, Meeting, Evaluation, Intake, Home Visit
  - Status: Confirmed, Tentative, Cancelled
  - Participants: Can add multiple coordinators (employees) and clients
  - Description (optional)

- **Herinnering (Reminder)**: Task/deadline reminders with:
  - Title (required)
  - Due time (required)
  - Description (optional)
  - Completed status tracking

**View Event Details:**
- Full event information display
- Date and time details
- Location information
- Description
- Participant list (with avatars and names)
- Type and status badges
- Completion status (for reminders)
- Created and updated timestamps

**Edit Events:**
- Full edit capability for all appointment fields
- Can add/remove participants
- Change status, type, times, location
- For reminders: can toggle completion status

**Delete Events:**
- Delete appointments and reminders with confirmation dialog

### Data Entities

#### Appointments
- **id**: Unique identifier
- **title**: Event title
- **description**: Optional details
- **startTime**: Start datetime
- **endTime**: End datetime
- **location**: Physical or virtual location
- **type**: general | meeting | evaluation | intake | visit
- **status**: confirmed | tentative | cancelled
- **participants**: Array of participants (employees and clients)
- **organizerId**: Creator of the appointment
- **createdAt**: Creation timestamp
- **updatedAt**: Last update timestamp

#### Reminders
- **id**: Unique identifier
- **title**: Reminder title
- **description**: Optional details
- **dueTime**: Deadline datetime
- **isCompleted**: Completion status (boolean)
- **userId**: Assigned user
- **createdAt**: Creation timestamp
- **updatedAt**: Last update timestamp

### Participants System
- **Coördinatoren (Coordinators)**: Employees who can be assigned to appointments
- **Cliënten (Clients)**: Current in-care clients who can be assigned to appointments
- Both types can be added as participants to appointments

### User Actions
- Navigate between calendar views
- Create new appointments/reminders via dialog
- Click on events to view details
- Edit existing appointments/reminders
- Delete events with confirmation
- Filter/search for events
- Add/remove participants

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Upcoming Appointments Today**: Count of appointments scheduled for today
2. **Today's Appointments by Type**: Breakdown (Evaluations, Intakes, Home Visits, Meetings)
3. **This Week's Appointments**: Total count for the week
4. **Upcoming Deadlines**: Open reminders with due dates
5. **Recent Activity**: Last created/modified appointments
6. **Coordinator Availability**: Which coordinators have appointments when

**Potential Dashboard Widgets:**
- Today's agenda timeline
- Upcoming appointments list (next 5)
- Pending reminders/ deadlines
- Appointment type breakdown for today/week
- Coordinator load/distribution

---

## 2. Aanmeldingen (Registrations) Page

**Location:** `/aanmeldingen`

### Purpose
The Aanmeldingen page manages new client registrations from referral organizations. This is the entry point where potential clients first enter the system before going through intake and possibly moving to waiting list or in-care status.

### Key Features

#### Statistics Overview
The page displays 4 key metrics at the top:
1. **Totaal Aanmeldingen**: Total registrations count (yearly)
2. **Voltooid (Completed)**: Number of completed registrations with completion rate percentage
3. **Bijlagen (Attachments)**: Total document attachments and average per registration
4. **In Behandeling (Pending)**: Registrations currently under review

#### Registration Status Types
- **In behandeling (Pending)**: Registrations being processed (amber/orange)
- **Voltooid (Completed)**: Registration process complete (green)
- **Goedgekeurd (Approved)**: Registration approved (blue)

#### Care Types (Zorgvormen)
1. **Beschermd Wonen 24/7** - Protected living with 24/7 supervision
2. **Semi Zelfstandig Wonen** - Semi-independent living
3. **Zelfstandig Begeleid Wonen** - Independent assisted living
4. **Ambulante begeleiding** - Ambulatory/outpatient care

#### Intake Status Tracking
- **Intake voltooid**: Intake process has been completed
- **Intake ontbreekt**: Intake has not yet been conducted

#### Filtering and Search
- **Search**: Search by client name, referrer, or organization
- **Status Filter**: Filter by registration status (All, In Treatment, Completed)
- **Intake Filter**: Filter by intake completion (All, Intake Completed, Intake Missing)
- Pagination support for large lists

#### Registration Information Displayed
Each registration card shows:

**Client Information:**
- Full name (first name, last name)
- Avatar with initials
- Registration date
- Registration ID
- BSN (Dutch social security number)
- Date of birth

**Referral Information:**
- Referring organization name (or "Directe aanmelding" for direct registrations)
- Contact person at organization
- Phone number
- Organization details

**Care Details:**
- Care type (Zorgvorm) requested
- Registration reason (Reden van aanmelding)
- Number of attached documents
- Additional notes

**Status Indicators:**
- Registration status badge (pending/completed/approved)
- Intake completion status badge
- Color-coded left border indicating status

#### Registration Management Actions
- **Bekijken (View)**: View registration details
- **Bewerken (Edit)**: Edit registration information
- **Verwijderen (Delete)**: Delete registration with confirmation

#### Registration Dialog (Create/Edit)

**Client Data Section:**
- First name (required)
- Last name (required)
- Date of birth (required)
- Gender: Male/Female/Other (required)
- BSN: 9-digit Dutch social security number (required)

**Referring Organization Section:**
- Search and select existing referring organization from database
- OR create new organization on-the-fly:
  - Organization name (required)
  - Contact person (required)
  - Phone number (required)
  - Email address (required)

**Registration Details Section:**
- Care type (required) - dropdown with 4 options
- Registration date (required)

**Reason Section:**
- Registration reason (required, minimum 10 characters) - detailed description

**Additional Information:**
- Additional notes (optional) - special circumstances

**Document Upload:**
- Multiple file upload support
- Accepts: PDF, DOC, DOCX, JPG, JPEG, PNG
- Shows upload progress
- Displays file details and size
- Can remove uploaded files
- Preserves existing attachments when editing

#### Export Functionality
- Export registration data to Excel
- Export registration data to PDF
- Includes all relevant fields: client info, BSN, dates, status, care type, referrer, etc.

#### Integration Points
- **Client Creation**: If registration proceeds to intake, a client record is created (hasClient flag)
- **Warning System**: When editing a registration that has a client record, warns that changes will also affect the client dossier

### Data Entities

#### Registration
- **id**: Unique identifier
- **firstName**: Client's first name
- **lastName**: Client's last name
- **bsn**: Dutch social security number (9 digits)
- **dateOfBirth**: Date of birth
- **gender**: male | female | other
- **refferingOrgId**: ID of referring organization (nullable)
- **orgName**: Name of referring organization (nullable)
- **orgContactPerson**: Contact person at organization (nullable)
- **orgPhoneNumber**: Organization phone number (nullable)
- **orgEmail**: Organization email (nullable)
- **careType**: protected_living | semi_independent_living | independent_assisted_living | ambulatory_care
- **registrationDate**: Date when registration was received
- **registrationReason**: Detailed reason for registration (required, min 10 chars)
- **additionalNotes**: Optional special circumstances
- **numberOfAttachments**: Count of attached documents
- **status**: pending | completed | approved
- **intakeCompleted**: Boolean indicating if intake has been done

#### Referring Organization
- **id**: Unique identifier
- **name**: Organization name
- **contactPerson**: Primary contact person
- **phoneNumber**: Contact phone number
- **email**: Contact email
- **inCareCount**: Number of in-care clients from this org (when requested)
- **waitingListCount**: Number of waiting list clients from this org (when requested)
- **dischargedCount**: Number of discharged clients from this org (when requested)
- **createdAt**: Creation timestamp
- **updatedAt**: Last update timestamp

#### Registration Statistics
- **totalCount**: Total number of registrations
- **approvedCount**: Number of approved registrations
- **inReviewCount**: Number of registrations under review

### Workflow Context

1. **New Registration**: Created when a referral organization sends a client
2. **In Treatment**: Registration is being reviewed and processed
3. **Intake**: If registration approved, intake process begins (tracked separately)
4. **Completed**: Registration process complete
5. **Next Steps**: After intake and approval, may move to:
   - Waiting List (Wachtlijst)
   - In Care (In Zorg)

### User Actions
- Create new registration
- Edit existing registration
- Delete registration (with confirmation)
- View registration details
- Filter and search registrations
- Export data to Excel/PDF
- Upload/manage attachments
- Create new referring organization on-the-fly

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Total Registrations This Year**: New client registrations
2. **Pending Registrations**: Registrations awaiting action
3. **Registrations Completion Rate**: Percentage completed
4. **Intake Pending**: Registrations that haven't had intake yet
5. **Care Type Distribution**: Which care types are being requested most
6. **Top Referring Organizations**: Which organizations refer most clients
7. **Average Processing Time**: Time from registration to completion
8. **Attachment Rate**: Average documents per registration

**Potential Dashboard Widgets:**
- Registrations overview (total, pending, completed)
- Recent registrations list (last 5-10)
- Care type breakdown chart
- Referral source breakdown (which organizations)
- Registration timeline (registrations over time)
- Intake pending alert
- Processing time metrics

**Critical Alerts:**
- High pending registrations (backlog)
- Registrations pending intake too long
- Missing attachments on critical registrations

---

## 3. Intake Page

**Location:** `/intakes`

### Purpose
The Intake page manages intake conversations and assessments with registered clients. This is the face-to-face meeting phase where clients who have been registered come for their first intake conversation before potentially being placed on the waiting list or admitted to care.

### Key Features

#### Statistics Overview
The page displays 3 key metrics at the top:
1. **Totaal Intakes**: Total number of intakes in the system
2. **Conversie naar Zorg**: Percentage of intakes that convert to actual care clients
3. **In Afwachting**: Intakes that are pending (awaiting action)

#### Intake Status Types
- **In Afwachting (Pending)**: Intake planned or in progress (amber/orange)
- **Afgerond (Completed)**: Intake conversation completed (green)

#### Intake Workflow Actions
- **Naar Wachtlijst**: Move pending intake to waiting list (with priority selection) - only available for pending intakes
- **Details**: View full intake details
- **Bewerken**: Edit intake information
- **Annuleren**: Cancel intake (with confirmation)

#### Filtering and Search
- **Search**: Search by client name, location, or coordinator
- **Status Filter**: Filter by intake status (All, In Treatment, Completed)
- Pagination support for large lists

#### Intake Information Displayed
Each intake card shows:

**Client Information:**
- Full name (first name, last name)
- Avatar with initials
- Client BSN (Dutch social security number)

**Intake Details:**
- Intake date and time
- Location name
- Status badge (pending/completed)

**Coordinator & Organization:**
- Assigned coordinator (first name, last name)
- Organization name (if applicable)
- Location details

#### Intake Dialog (Create/Edit)

**Client Selection:**
- Search and select registration (only shows registrations without completed intake)
- Displays client name and BSN for verification
- Required field

**Intake Details:**
- **Datum (Date)**: Intake appointment date (required)
- **Tijd (Time)**: Intake appointment time (required, default 09:00)
- **Locatie (Location)**: Searchable location selection with address (required)
- **Coördinator (Coordinator)**: Searchable employee/coordinator selection (required)
- **Verwijzer (Main Provider)**: Name of the referring/main provider
- **Evaluatie Interval (weeks)**: Number of weeks between evaluation moments (default 6, min 1, max 52)

**Additional Information:**
- **Gezinssituatie (Family Situation)**: Description of the client's family situation
- **Aandachtsgebieden (Focus Areas)**: Important focus areas for care
- **Beperkingen (Limitations)**: Any limitations or restrictions
- **Notities (Notes)**: Optional additional notes

**Care Goals (Zorgdoelen):**
- Multiple goals can be added (dynamic list)
- Each goal includes:
  - Title of the goal
  - Description and details
- Goals are numbered for clarity
- Can be added or removed dynamically

#### Move to Waiting List Dialog
When moving a pending intake to the waiting list:

**Priority Selection:**
- **Laag (Low)**: Lower priority (green)
- **Normaal (Normal)**: Normal priority (blue, default)
- **Hoog (High)**: Higher priority (red) - gets placed sooner

**Client Information Displayed:**
- Client name
- BSN for verification

**Context Note:**
Higher priority means the client will get placement opportunity sooner.

#### Export Functionality
- Export intake data to Excel
- Export intake data to PDF
- Includes: client name, intake date/time, status, coordinator, location

### Data Entities

#### Intake
- **id**: Unique identifier
- **registrationFormId**: ID of the linked registration
- **intakeDate**: Date of intake appointment
- **intakeTime**: Time of intake appointment (HH:MM format)
- **locationId**: ID of the location
- **locationName**: Name of the location
- **coordinatorId**: ID of the assigned coordinator
- **coordinatorFirstName**: Coordinator's first name
- **coordinatorLastName**: Coordinator's last name
- **mainProvider**: Name of the main provider/referrer
- **organizationName**: Name of the organization
- **clientFirstName**: Client's first name
- **clientLastName**: Client's last name
- **clientBsn**: Client's BSN
- **status**: pending | completed
- **familySituation**: Description of family situation (detailed view)
- **focusAreas**: Important focus areas (detailed view)
- **goals**: Array of care goals (detailed view)
- **limitations**: Description of limitations (detailed view)
- **notes**: Additional notes (detailed view)
- **evaluationIntervalWeeks**: Weeks between evaluations (detailed view)
- **hasClient**: Boolean indicating if client record was created (detailed view)
- **careType**: Care type from registration (detailed view)
- **clientEmail**: Client email (detailed view)
- **clientPhone**: Client phone (detailed view)
- **clientDateOfBirth**: Client date of birth (detailed view)
- **clientGender**: Client gender (detailed view)
- **updatedAt**: Last update timestamp

#### Goal (Zorgdoel)
- **id**: Optional unique identifier
- **title**: Title of the goal
- **description**: Description and details of the goal

#### Intake Statistics
- **totalCount**: Total number of intakes
- **pendingCount**: Number of pending intakes
- **conversionPercentage**: Percentage of intakes that convert to care clients

#### Waiting List Priority
- **low**: Laag (Low)
- **normal**: Normaal (Normal)
- **high**: Hoog (High)

### Workflow Context

1. **Registration**: Client is registered in the system (from Aanmeldingen page)
2. **Intake Scheduled**: Intake appointment is created with date, time, location, and coordinator
3. **Intake Conducted**: Face-to-face intake conversation with client, collecting detailed information:
   - Family situation
   - Focus areas
   - Limitations
   - Care goals
4. **Intake Completed**: Intake status changed to completed
5. **Next Steps**: After completed intake, client can be:
   - Moved to Waiting List (Wachtlijst) with priority
   - Directly admitted to care (In Zorg) if capacity available

### User Actions
- Create new intake (select registration, schedule appointment)
- Edit existing intake
- Cancel/delete intake
- View intake details
- Move pending intake to waiting list (with priority)
- Filter and search intakes
- Export data to Excel/PDF
- Add/remove care goals
- Set evaluation interval

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Pending Intakes**: Number of intakes awaiting completion
2. **Today's Intakes**: Intakes scheduled for today
3. **This Week's Intakes**: Intakes scheduled this week
4. **Conversion Rate**: Percentage of intakes that become care clients
5. **Intake Completion Rate**: How many intakes are being completed vs. scheduled
6. **Coordinator Intake Load**: Number of intakes per coordinator
7. **Average Evaluation Interval**: Average weeks set between evaluations
8. **Goals Set Per Intake**: Average number of care goals defined
9. **Pending Intakes Aging**: How long pending intakes have been waiting

**Potential Dashboard Widgets:**
- Intake overview (total, pending, completed)
- Upcoming intakes list (today and this week)
- Conversion rate trend (intake → care)
- Pending intakes requiring action
- Coordinator workload (intakes per coordinator)
- Care goals statistics
- Recent completed intakes
- Priority distribution for waiting list moves

**Critical Alerts:**
- High number of pending intakes
- Intakes scheduled overdue
- Low conversion rate (intakes not converting to care)
- Pending intakes aging (long time without completion)
- Coordinators with high intake load

---

## 4. Wachtlijst (Waiting List) Page

**Location:** `/wachtlijst`

### Purpose
The Wachtlijst page manages clients who have completed intake and are waiting to be admitted to care. This is the queue where clients wait for availability and placement opportunities based on priority and care type.

### Key Features

#### Statistics Overview
The page displays 4 key metrics at the top:
1. **Totaal op Wachtlijst**: Total number of clients on waiting list
2. **Gemiddelde Wachttijd**: Average waiting time in days (with progress bar and months conversion)
3. **Hoge Prioriteit**: Number of high-priority clients (with percentage of total)
4. **Per Prioriteit**: Breakdown by priority (High, Normal, Low counts)

#### Priority Types (with color coding)
- **Hoog (High)**: Red - Urgent, needs placement soonest
- **Normaal (Normal)**: Blue - Standard priority
- **Laag (Low)**: Gray/Slate - Lower urgency

#### Care Types (with color coding and icons)
1. **Beschermd Wonen** (Protected Living) - Purple with Shield icon
   - 24/7 supervised living arrangements

2. **Semi-zelfstandig Wonen** (Semi-independent Living) - Blue with Home icon
   - Semi-independent living situations

3. **Begeleid Zelfstandig Wonen** (Independent Assisted Living) - Emerald with Users icon
   - Independent living with assistance

4. **Ambulante Zorg** (Ambulatory Care) - Pink with Stethoscope icon
   - Outpatient/ambulatory care services

#### Waiting Time Indicators
- **Korte wachttijd**: Less than 30 days (blue)
- **Gemiddelde wachttijd**: 30-60 days (amber)
- **Lange wachttijd**: More than 60 days (red)
- Visual progress bar showing wait time percentage

#### Filtering and Search
- **Search**: Search by client name, BSN, location, or referrer
- **Priority Filter**: Filter by priority (All, High, Normal, Low)
- **Care Type Filter**: Filter by care type (All, Protected Living, Semi-independent, Independent Assisted, Ambulatory)
- Pagination support for large lists

#### Client Information Displayed
Each waiting list card shows:

**Client Information:**
- Full name (first name, last name)
- Avatar with initials
- BSN (Dutch social security number)
- Date of birth
- Gender (Man/Vrouw/Anders)
- Phone number (if available)

**Care Details:**
- Priority badge (Hoog/Normaal/Laag) with icon and color
- Care type badge with icon and color
- Location name
- Assigned coordinator (full name)
- Referring organization name

**Waiting Information:**
- Date added to waiting list (Aangemeld)
- Wait time in days (dgn) with visual progress bar
- Wait time category label (short/medium/long)

**Additional Information:**
- Focus areas (Aandachtsgebieden) - important care focus areas from intake
- Notes (Opmerkingen) - additional remarks or special circumstances

#### Move to Care (Naar Zorg) Action
Primary action button to admit client from waiting list to active care:

**Move to Care Dialog:**
- **Startdatum Zorg (Care Start Date)**: Required - date when care begins
- **Einddatum Zorg (Care End Date)**: Required - end date of care period
- **Ambulante Uren per Week** (Ambulatory Weekly Hours):
  - Only shown for Ambulatory care type clients
  - Optional field for weekly hours allocation

**Process:**
1. Click "Naar Zorg" button on client card
2. Set care start and end dates
3. For ambulatory care: set weekly hours
4. Confirm to move client from waiting list to active care (In Zorg)
5. Client is removed from waiting list and added to in-care system

#### Export Functionality
- Export waiting list data to Excel
- Export waiting list data to PDF
- Includes all client details, care type, priority, wait times, etc.

### Data Entities

#### Waiting List Client
- **id**: Unique identifier
- **firstName**: Client's first name
- **lastName**: Client's last name
- **bsn**: Dutch social security number (9 digits)
- **dateOfBirth**: Date of birth
- **phoneNumber**: Client's phone number (nullable)
- **gender**: male | female | other
- **careType**: protected_living | semi_independent_living | independent_assisted_living | ambulatory_care
- **waitingListPriority**: low | normal | high
- **focusAreas**: Important care focus areas from intake (nullable)
- **notes**: Additional remarks (nullable)
- **createdAt**: Date added to waiting list
- **locationId**: ID of preferred location
- **locationName**: Name of location
- **coordinatorId**: ID of assigned coordinator
- **coordinatorFirstName**: Coordinator's first name
- **coordinatorLastName**: Coordinator's last name
- **referringOrgName**: Name of referring organization (nullable)

#### Waiting List Statistics
- **totalCount**: Total clients on waiting list
- **countsByPriority**: Object with counts by priority (high, normal, low)
- **highPriorityCount**: Number of high-priority clients
- **averageDaysWaiting**: Average wait time in days for all clients

#### Move to Care Request
- **careStartDate**: Start date of care (YYYY-MM-DD)
- **careEndDate**: End date of care (YYYY-MM-DD)
- **ambulatoryWeeklyHours**: Weekly hours for ambulatory care clients (only for ambulatory_care type)

### Workflow Context

1. **Registration**: Client is registered (Aanmeldingen page)
2. **Intake**: Face-to-face intake conversation completed (Intakes page)
3. **Added to Waiting List**: Client placed on waiting list with priority:
   - High priority: urgent needs
   - Normal priority: standard queue
   - Low priority: can wait longer
4. **Waiting Period**: Client waits on waiting list:
   - Wait time tracked from createdAt date
   - Status monitored (short/medium/long wait times)
5. **Placement Opportunity**: When capacity available:
   - High priority clients offered placement first
   - Then normal priority
   - Finally low priority
6. **Move to Care**: Client admitted to active care:
   - Care start and end dates set
   - For ambulatory: weekly hours assigned
   - Client removed from waiting list
   - Added to In Zorg (In Care) system

### User Actions
- View waiting list overview
- Filter by priority and care type
- Search clients
- Move client to care (set start/end dates)
- Export data to Excel/PDF
- Monitor wait times
- View priority distribution
- Track average wait times

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Total on Waiting List**: Overall queue size
2. **High Priority Count**: Urgent cases requiring attention
3. **Average Wait Time**: How long clients are waiting overall
4. **Wait Time Distribution**: Breakdown by wait time categories (short/medium/long)
5. **Care Type Distribution**: Which care types are most in demand
6. **Priority Distribution**: Balance of high/normal/low priorities
7. **Longest Waiting Clients**: Clients waiting over 60 days (alert)
7. **New Additions to Waiting List**: Recently added clients
8. **Placement Rate**: How many clients are moving from waiting list to care

**Potential Dashboard Widgets:**
- Waiting list overview (total, high priority, average wait)
- Priority breakdown chart (pie/donut chart)
- Care type distribution (bar chart)
- Wait time distribution (histogram)
- Urgent alerts (high priority, long wait times)
- Recent additions to waiting list
- Top longest-waiting clients
- Placement rate trend (waiting list → care per month)

**Critical Alerts:**
- High number of high-priority clients
- Clients waiting > 60 days (long wait times)
- Average wait time increasing trend
- Imbalance in priority distribution
- Specific care types with excessive wait times
- Low placement rate (clients not moving to care)

---

## 5. In Zorg (In Care - Contracts) Page

**Location:** `/inzorg`

### Purpose
The In Zorg page manages clients who are actively receiving care. This is the main operational hub where care is delivered, tracked, monitored, and managed on a daily basis.

### Key Features

#### Statistics Overview
The page displays 3 key metrics at the top:
1. **Totaal**: Total number of clients actively in care
2. **Zorgduur (Care Duration)**: Average number of days clients have been in care
3. **Verdeling Zorgtypes (Care Type Distribution)**: Breakdown showing counts for each care type:
   - Beschermd (Protected Living)
   - Semi-zelfstandig (Semi-independent)
   - Beg. Zelfstandig (Independent Assisted)
   - Ambulant (Ambulatory)

#### Care Types (with icons and colors)
1. **Beschermd Wonen** (Protected Living) - Purple with Shield icon
   - 24/7 supervised living with full care

2. **Semi-zelfstandig Wonen** (Semi-independent Living) - Blue with Home icon
   - Semi-independent living with support

3. **Begleid Zelfstandig Wonen** (Independent Assisted Living) - Emerald with Users icon
   - Independent living with assistance

4. **Ambulante Zorg** (Ambulatory Care) - Amber with Stethoscope icon
   - Outpatient care with weekly hours tracking

#### Care End Status Types (with color coding)
- **Actief (Active)**: Green - More than 90 days until care ends
- **Actueel (Current)**: Blue - 31-90 days until care ends
- **Bijna verlopen (About to expire)**: Amber - 1-30 days until care ends
- **Verlopen (Expired)**: Red - Care end date has passed

#### Care Duration Indicators
- **New (less than 90 days)**: Muted/gray
- **Short-term (90-180 days)**: Emerald
- **Medium-term (180-365 days)**: Blue
- **Long-term (over 365 days)**: Purple

#### Care Duration Tracking
- **Accommodation-based care**: Tracks "Weken in Zorg" (weeks in care)
  - Protected Living, Semi-independent, Independent Assisted
- **Ambulatory care**: Tracks "Gebruikte Uren" (used hours)
  - Weekly hours allocation and usage

#### Filtering and Search
- **Search**: Search by client name, BSN, location, or coordinator
- **Care Type Filter**: Filter by care type (All, Protected Living, Semi-independent, Independent Assisted, Ambulatory)
- Pagination support for large lists

#### Client Information Displayed
Each client card shows:

**Client Basic Info:**
- Full name (first name, last name)
- Avatar with initials
- Care status badge (Active/About to expire/Expired)
- Gender (Man/Vrouw/Anders)
- BSN (Dutch social security number)
- Date of birth
- Care duration badge (weeks in care)
- Phone number

**Care Details:**
- Care type badge with icon and color
- Location name
- Assigned coordinator (full name)
- Referring organization name

**Care Period Information:**
- Start date (Start Zorg)
- End date (Einde Zorg)
- Days until end (Dagen tot einde)
- Care end status badge
- Used care units:
  - Accommodation types: Weeks in care (Weken Verblijfd)
  - Ambulatory: Used hours (Gebruikte Uren)

#### Client Details Dialog (Full Dossier View)

**Tabbed Interface with 5 Sections:**

1. **Overzicht (Overview) Tab:**
   - **Header Info:**
     - Client name and avatar
     - Age and location
     - Care type badge (BW/KTC/BZW)
     - Alert status badge (Vergevallen/Bijna vervallen/Kritiek/Actueel)
     - Quick stats: WLz (care duration), monthly costs, budget used/total, start date
   
   - **Contact Information Card:**
     - Email (with "Privé" badge for private)
     - Phone number
     - Full address
   
   - **Care Period & Status Card:**
     - **Zorgperiode:**
       - Start date
       - End date
       - Herindicatie (Re-indication) date
     - **Status Information:**
       - Current status (Actief/Uitstroom/Pauze/Beëindigd)
       - Care plan status (Compleet/In behandeling/Ontbrekend)
       - Last contact date
     - **Location & Provider:**
       - Location name
       - Main provider (Hoofdaanbieder)
       - Care type (Zorgvorm)

2. **Financieel (Financial) Tab:**
   - **Budget Overview Card:**
     - Total budget amount (€)
     - Used amount (€)
     - Remaining amount (€)
     - Progress bar showing usage percentage
     - Average per month (€)
     - Forecast/prognosis (€)
   
   - **Kostenverdeling (Cost Distribution) Card:**
     - **Personeelskosten (Staff costs):**
       - Amount (€)
       - Progress bar (70% shown)
     - **Verblijfskosten (Accommodation costs):**
       - Amount (€)
       - Progress bar (30% shown)
     - **Cost vs Limit:**
       - Current costs vs. limit comparison
       - Warning badge if approaching/exceeding limit
       - Progress bar showing percentage of limit used

3. **Zorg & Behandeling (Care & Treatment) Tab:**
   - **Zorgplan & Behandeling Section:**
     - Care plan and treatment journey overview
     - Goals (Doelstellingen):
       - Self-reliance goals (Zelfredzaamheid verbeteren)
       - Social integration (Sociale integratie)
       - Daily structure (Dagstructuur opbouwen)
       - Trauma processing (Traumaverwerking)
     - Interventions (Interventies):
       - Weekly therapy (Wekelijkse therapie)
       - Group sessions (Groepssessies)
       - Supervised living (Begeleid wonen)
       - Family support (Gezinsondersteuning)

4. **Documenten (Documents) Tab:**
   - Document management interface
   - Upload documents button
   - Document grid showing:
     - File name
     - Upload date
     - Document type: Besluit (Decision), Plan (Care Plan), Verslag (Report), ID (ID card), Medisch (Medical)
     - Download button for each document
   - Upload placeholder for new files

5. **Tijdlijnen (Timeline) Tab:**
   - Activity log showing all changes and events
   - Timeline entries include:
     - Title of activity
     - Time of activity
     - User who performed action
     - Type of activity: Zorg (Care), Document, Status, Afspraak (Appointment)
   - Filter and Export buttons available

**Action Buttons:**
- Download entire dossier (Download Dossier)
- Print dossier (Afdrukken)
- Edit dossier (Bewerk Dossier)
- Close dialog

### Data Entities

#### In Care Client
- **id**: Unique identifier
- **firstName**: Client's first name
- **lastName**: Client's last name
- **bsn**: Dutch social security number
- **dateOfBirth**: Date of birth
- **phoneNumber**: Client's phone number (nullable)
- **gender**: male | female | other
- **careType**: protected_living | semi_independent_living | independent_assisted_living | ambulatory_care
- **careStartDate**: When care began
- **careEndDate**: Scheduled end of care
- **locationId**: ID of care location
- **locationName**: Name of location
- **coordinatorId**: ID of assigned coordinator
- **coordinatorFirstName**: Coordinator's first name
- **coordinatorLastName**: Coordinator's last name
- **referringOrgName**: Name of referring organization (nullable)
- **weeksInAccommodation**: Weeks in care (for accommodation types, nullable)
- **usedAmbulatoryHours**: Hours used (for ambulatory care, nullable)
- **goals**: Array of client goals for evaluations
- **email**: Client email (from details)
- **telefoon**: Client phone (from details)
- **locatie**: Full address (from details)
- **leeftijd**: Age (from details)
- **zorgvorm**: Care type code (BW/KTC/BZW/AMB from details)
- **status**: Current status (Actief/Uitstroom/Pauze/Beëindigd)
- **alertStatus**: Alert status (verlopen/bijna_verlopen/kritiek/actueel)
- **startDatum**: Care start date (from details)
- **eindDatum**: Care end date (from details)
- **herindicatieDatum**: Re-indication date (from details)
- **laatsteContact**: Last contact date (from details)
- **hoofdaanbieder**: Main provider name (from details)
- **zorgplanStatus**: Care plan status (compleet/in_behandeling/ontbrekend)
- **budget**: Total budget amount (from details)
- **zorgkosten**: Current care costs (from details)
- **zorgkostenLimiet**: Care cost limit (from details)
- **beschikkingsGebruikt**: Budget/allowance used (from details)
- **beschikkingsTotaal**: Total budget/allowance (from details)
- **beschikkingsEenheid**: Unit of budget (uren/weken/dag)

#### In Care Statistics
- **totalCount**: Total clients in care
- **averageDaysInCare**: Average days clients have been in care
- **countsByCareType**:
  - ambulatoryCare: Number of ambulatory care clients
  - independentAssistedLiving: Number of independent assisted living clients
  - protectedLiving: Number of protected living clients
  - semiIndependentLiving: Number of semi-independent living clients

#### Client Goal
- **id**: Unique identifier
- **clientId**: Client this goal belongs to
- **title**: Title of goal
- **description**: Description of goal (optional)
- **createdAt**: When goal was created
- **updatedAt**: Last update of goal

### Workflow Context

1. **Registration**: Client registered (Aanmeldingen)
2. **Intake**: Face-to-face intake completed (Intakes)
3. **Waiting List**: Client placed on waiting list (Wachtlijst)
4. **Move to Care**: Client admitted to active care:
   - Care start date set
   - Care end date determined
   - For ambulatory: weekly hours allocated
   - Budget and cost limits established
   - Care plan created
   - Goals defined
   - Coordinator assigned
5. **Active Care Phase**: Client receives care:
   - Care delivery tracked (weeks for accommodation, hours for ambulatory)
   - Budget and costs monitored
   - Goals and interventions documented
   - Re-indication date planned
   - Status changes (Active/Pause/Discharge)
6. **Care End Approaching**: When nearing end date:
   - Status changes to "About to expire" (1-30 days)
   - Review and extension process initiated
   - Discharge planning begins
7. **Discharge**: Care ends:
   - Status becomes "Expired" or "Discharged"
   - Final evaluation conducted
   - Documents finalized
   - Handover to discharge process (Uitstroom)

### User Actions
- View all clients in care
- Filter by care type
- Search clients
- View full client dossier (detailed dialog)
- Monitor care duration and end dates
- Track budgets and costs
- Manage care plans and goals
- Upload and manage documents
- View activity timeline
- Export data to Excel/PDF
- Edit client information
- Monitor care end dates and status

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Total Active Clients**: Overall number of clients receiving care
2. **Care Type Distribution**: Breakdown by care type
3. **Average Care Duration**: How long clients typically stay in care
4. **Expiring Soon**: Contracts ending within 30 days (urgent)
5. **Expired Contracts**: Contracts that have ended (require action)
6. **Care Capacity Utilization**: How close to capacity limits
7. **Budget Utilization**: Average budget usage percentage
8. **New Admissions**: Recently admitted clients
9. **Care Completion Rate**: Clients transitioning out vs staying in care

**Potential Dashboard Widgets:**
- Active clients overview (total, by care type)
- Care type breakdown chart
- Contract expiration warnings (1-30 days, expired)
- Average care duration trend
- Budget utilization overview
- New admissions this week/month
- Care end calendar (upcoming contract endings)
- Capacity utilization by location
- Re-indication schedule
- Coordinator workload distribution

**Critical Alerts:**
- Contracts expiring within 30 days (re-indication needed)
- Expired contracts (no longer in care but not discharged)
- Budgets at or near limits
- High cost clients exceeding budgets
- Long-term clients approaching review dates
- Clients without recent contact
- Capacity near maximum
- Ambulatory hours over/under allocation

---

## 6. Evaluaties (Evaluations) Page

**Location:** `/evaluaties`

### Purpose
The Evaluaties page manages periodic evaluations of clients who are actively receiving care. Evaluations are scheduled at regular intervals (set during intake, typically every 6 weeks) to assess client progress, track goal achievement, and adjust care plans as needed.

### Key Features

#### Statistics Overview
The page displays 5 key metrics at the top:

1. **Evaluatie Voortgang (Evaluation Progress)**: Large circular progress ring showing overall completion rate
   - Visual percentage display (e.g., 75%)
   - Shows "X van Y voltooid" (X of Y completed)

2. **Totaal**: Total number of evaluations (all statuses)

3. **Voltooid**: Number of completed evaluations (green)

4. **Binnenkort**: Evaluations due within 7 days (amber/yellow)

5. **Kritiek**: Overdue evaluations requiring immediate action (red)

#### Evaluation Categories (with color coding)

**1. Kritiek (Critical/Overdue) - Red**
- Evaluations past their deadline
- Requires immediate action
- Displays days overdue (e.g., "5d" overdue)
- Shows red sidebar border and alert icon

**2. Concept Evaluaties (Draft Evaluations) - Yellow/Amber**
- Partially completed evaluations saved as drafts
- Not yet submitted
- Shows "Niet afgerond" (not completed) badge
- Can be continued from draft
- Displays goal count and last updated date

**3. Binnenkort (Due Soon) - Blue**
- Evaluations due within next 7 days
- Upcoming scheduled evaluations
- Shows days until due (e.g., "3d")
- Collapsible section to save space
- Includes full client, coordinator, interval, location details

**4. Recent Afgerond (Recently Completed) - Emerald/Green**
- Completed evaluations
- Shows completion date
- Displays goal achievement (goals achieved / total goals)
- Progress badge color-coded:
  - Green (≥75% achievement)
  - Amber (50-74% achievement)
  - Red (<50% achievement)
- Collapsible section

#### Evaluation Status Types
- **Actueel (Up to Date)**: Green - Evaluation completed on time
- **Binnenkort (Due Soon)**: Amber - Evaluation due within 7 days
- **Achterstallig (Overdue)**: Red - Evaluation past deadline

#### Goal Progress Status Types
- **Niet gestart (Not Started)**: Gray
- **Opstartend (Starting)**: Blue
- **In uitvoering (In Progress)**: Cyan
- **Op schema (On Track)**: Emerald
- **Vertraagd (Delayed)**: Amber
- **Stagneert (Stagnant)**: Orange
- **Achteruitgang (Deteriorating)**: Red
- **Bijgesteld (Adjusted)**: Indigo
- **Niet van toepassing (Not Applicable)**: Gray
- **Behaald (Achieved)**: Emerald (darker)

#### Evaluation Information Displayed

**Upcoming/Due Soon Evaluations:**
- Client name and avatar with initials
- Evaluation interval (weeks between evaluations)
- Location name
- Coordinator name
- Deadline date
- Days until/days overdue badge
- Start evaluation action button

**Draft Evaluations:**
- Client name and avatar
- Last updated date (e.g., "12 Jan")
- Goal count (e.g., "4 doelen")
- Continue draft action button
- Pagination support

**Completed Evaluations:**
- Client name and avatar
- Coordinator name
- Completion date (Afgerond)
- Goals achieved/total (e.g., "5/6")
- Achievement percentage badge (color-coded)
- View details action button
- Pagination support

#### Alert Banner
When overdue evaluations exist:
- Red gradient banner displayed at top
- Shows count: "{X} evaluaties achterstallig"
- Message: "Deze evaluaties zijn over de deadline en vereisen onmiddellijke actie"
- Lightning bolt icon for urgency

#### Evaluation Modal (Create/Edit/Continue Draft)

**Mode 1: Select Client**
- Search and select from clients in care
- Shows full name, avatar, BSN for verification
- Required for new evaluations

**Mode 2: Client Selected - Last Evaluation Context**
If previous evaluation exists:
- Shows last evaluation date
- Displays last evaluation's goals and progress
- Shows coordinator from last evaluation
- Shows overall notes from last evaluation
- Back button to select different client
- Edit existing evaluation button

**Mode 3: Evaluation Form**

**Basic Information:**
- Client name (auto-populated from selection)
- Evaluation date picker (defaults to today)
- Coordinator selection (defaults to logged-in user)

**Goals Section:**
Dynamically loaded client's current goals with progress tracking:
- For each goal:
  - Goal title and description
  - Status dropdown with all 10 progress statuses
  - Notes field for progress notes
  - Optional "Goal is not applicable" checkbox
  - Optional "Goal is adjusted" checkbox (indicates goal was modified since set)
- Add new goals button

**Overall Notes Section:**
- Large text area for overall evaluation notes
- General observations not tied to specific goals
- Can include recommendations, concerns, or next steps

**Action Buttons:**
- **Opslaan als Concept (Save as Draft)**:
  - Saves current state as draft
  - Evaluation appears in Drafts section
  - Can be continued later
  - No next evaluation date set

- **Indienen (Submit)**:
  - Completes and submits the evaluation
  - Evaluation moves to completed section
  - Next evaluation date calculated based on interval
  - Next evaluation appears in Due Soon or Upcoming lists

#### Evaluation History Dialog
View complete evaluation history for a specific client:
- Shows timeline of all past evaluations
- For each evaluation:
  - Evaluation date
  - Goal title and status
  - Progress notes
  - Coordinator name
  - Overall notes
- Can see progression over time
- Export option available

#### Draft Management
- Continue existing drafts
- Delete drafts (not shown in UI but available)
- Convert drafts to full evaluations on submit

### Data Entities

#### Evaluation
- **id**: Unique identifier
- **clientId**: ID of the client being evaluated
- **clientFirstName**: Client's first name
- **clientLastName**: Client's last name
- **clientLocation**: Care location
- **goalName**: Name of the goal being evaluated
- **evaluationType**: periodic | initial | final
- **status**: up_to_date | due_soon | overdue
- **dueDate**: When evaluation is due
- **completedDate**: When evaluation was completed (null if pending)
- **coordinatorFirstName**: Evaluator's first name
- **coordinatorLastName**: Evaluator's last name
- **score**: Overall evaluation score (null if not completed)
- **notes**: Evaluation notes

#### UpcomingEvaluationDTO
- **id**: Client ID
- **firstName**: Client's first name
- **lastName**: Client's last name
- **locationName**: Care location
- **coordinatorFirstName**: Assigned coordinator's first name
- **coordinatorLastName**: Assigned coordinator's last name
- **nextEvaluationDate**: When evaluation is due
- **evaluationIntervalWeeks**: Weeks between evaluations (from intake)
- **waitingListPriority**: low | normal | high (from waiting list)
- **hasDraft**: Whether a draft exists for this evaluation
- **draftId**: ID of existing draft (if hasDraft is true)

#### CompletedEvaluationDTO
- **evaluationId**: Evaluation ID
- **clientId**: Client ID
- **clientFirstName**: Client's first name
- **clientLastName**: Client's last name
- **evaluationDate**: When evaluation was completed
- **coordinatorFirstName**: Evaluator's first name
- **coordinatorLastName**: Evaluator's last name
- **goalsAchieved**: Number of goals achieved
- **totalGoals**: Total number of goals evaluated

#### DraftEvaluationListItemDTO
- **evaluationId**: Draft evaluation ID
- **clientId**: Client ID
- **clientFirstName**: Client's first name
- **clientLastName**: Client's last name
- **evaluationDate**: Planned evaluation date
- **goalsCount**: Number of goals in draft
- **updatedAt**: Last time draft was saved

#### DraftEvaluationDTO
- **evaluationId**: Draft ID
- **clientId**: Client ID
- **clientFirstName**: Client's first name
- **clientLastName**: Client's last name
- **coordinatorFirstName**: Coordinator's first name
- **coordinatorLastName**: Coordinator's last name
- **evaluationDate**: Planned evaluation date
- **overallNotes**: General evaluation notes
- **goalProgress**: Array of goal progress items
- **createdAt**: When draft was created
- **updatedAt**: Last update timestamp

#### GoalProgressDTO
- **goalId**: ID of the goal
- **status**: Goal progress status (one of 10 types)
- **progressNotes**: Notes about goal progress

#### GoalProgressItemDTO (includes goal title)
- **goalId**: Goal ID
- **goalTitle**: Title of the goal
- **status**: Current status
- **progressNotes**: Progress notes

#### CreateEvaluationRequest
- **clientId**: Client being evaluated
- **coordinatorId**: Evaluator ID
- **evaluationDate**: Evaluation date
- **isDraft**: Whether to save as draft or submit
- **overallNotes**: General evaluation notes
- **progressLogs**: Array of goal progress data

#### CreateEvaluationResponse
- **id**: Created evaluation ID
- **isDraft**: Whether it's a draft
- **nextEvaluationDate**: Next evaluation due date (only set when not draft)

#### UpdateEvaluationRequest
- **evaluationDate**: Updated evaluation date
- **overallNotes**: Updated notes
- **progressLogs**: Updated goal progress data

#### LastEvaluationDTO
- **evaluationId**: Last evaluation ID
- **evaluationDate**: Date of last evaluation
- **coordinator**: Who conducted last evaluation
- **goalProgress**: Goal progress from last evaluation
- **overallNotes**: General notes from last evaluation

### Workflow Context

1. **Intake Completed**: Client admitted to care with evaluation interval set (e.g., 6 weeks)
2. **First Evaluation Scheduled**: Initial evaluation planned based on interval
3. **Evaluation Created**: Either:
   - Started fresh with new evaluation form
   - Continued from existing draft
4. **Evaluation Conducted**: Coordinator meets with client, assesses progress on each goal:
   - Sets status for each goal (10 possible statuses)
   - Adds notes for each goal
   - Writes overall notes
5. **Save as Draft OR Submit**:
   - **Draft**: Saves partial work, can continue later, no next date set
   - **Submit**: Completes evaluation, calculates next evaluation date
6. **Evaluation Completed**: 
   - Evaluation moves to "Recent Afgerond" section
   - Next evaluation automatically scheduled based on interval
   - Appears in "Binnenkort" until due, then "Kritiek" if overdue
7. **Ongoing Cycle**: Regular evaluations continue throughout care period at set intervals
8. **Care End**: Final evaluation marks end of care period
9. **Discharge**: Process moves to Uitstroom (Discharge) phase

### User Actions
- Create new evaluation (select client first)
- Start evaluation from scratch
- Continue existing draft
- Edit completed evaluation
- View evaluation history for client
- Search clients for evaluation
- Set goal progress for each goal
- Add overall evaluation notes
- Save as draft
- Submit complete evaluation
- Monitor overdue evaluations
- Track completion rate
- Export evaluation data

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Evaluations Completion Rate**: Percentage of evaluations completed on time
2. **Overdue Evaluations**: Count of evaluations requiring immediate action
3. **Upcoming Evaluations**: Evaluations due this week/month
4. **Average Goal Achievement**: How well clients are meeting goals
5. **Draft Evaluations**: Number of incomplete drafts (work in progress)
6. **Evaluations This Month**: Total evaluations completed this month
7. **Client Progress Tracking**: Clients improving/stagnant/deteriorating
8. **Coordinator Evaluation Load**: Evaluations per coordinator
9. **Average Evaluation Duration**: How long evaluations take to complete
10. **Evaluation Interval Compliance**: Are evaluations happening on schedule?

**Potential Dashboard Widgets:**
- Evaluation progress ring (completion rate)
- Overdue evaluations count with alert
- Upcoming evaluations list (next 5)
- Recent completed evaluations
- Goal achievement summary (overall %)
- Draft evaluations count
- Critical evaluations table
- Evaluation schedule calendar
- Coordinator workload (evaluations due)
- Client progress trends (improving/stagnant)
- Goal status distribution

**Critical Alerts:**
- Overdue evaluations (red alert banner)
- High number of draft evaluations (incomplete work)
- Clients with deteriorating goal status
- Evaluations falling behind schedule
- Goals marked as "stagnant" or "deteriorating"
- Coordinators with excessive evaluation load

---

## 7. Uitstroom (Discharge) Page

**Location:** `/uitstroom`

### Purpose
The Uitstroom page manages clients who have ended their care period (discharged). This is the final phase of the care journey, tracking completed discharges, generating closing reports, and documenting evaluation reports for quality assessment and future improvements.

### Key Features

#### Statistics Overview
The page displays 4 key metrics at top:

1. **Totaal Uitstroom**: Total number of discharges (all completed care journeys)
   - Label: "Afgesloten trajecten"

2. **Gemiddelde Zorgduur**: Average number of days in care across all discharges
   - Label: "Dagen in zorg"

3. **Verdeling Reden (Reason Distribution)**: Breakdown of discharge reasons:
   - **Volgens Plan** (According to Plan) - Green with checkmark icon
   - **Voortijdig** (Premature) - Amber with warning icon
   - Shows both counts and percentages

4. **Status Verdeling (Status Distribution)**: Current status of discharge processes:
   - **Lopend** (In Progress) - Blue with activity icon
   - **Afgerond** (Completed) - Emerald with checkmark icon

#### Discharge Reasons (with color coding and icons)

1. **Volgens Plan (According to Plan)** - Green
   - Treatment completed successfully
   - Care period ended as planned
   - Normal, expected completion
   - Icon: CheckCircle

2. **In Overeenstemming (Mutual Agreement)** - Blue
   - Both client and provider agreed to end care
   - Planned termination
   - Icon: CheckCircle (BadgeCheck)

3. **Eenzijdig Cliënt (Client Initiated)** - Amber/Yellow
   - Client requested to end care
   - Client-driven termination
   - Icon: AlertTriangle

4. **Eenzijdig Aanbieder (Provider Initiated)** - Orange
   - Provider ended care relationship
   - Provider-driven termination
   - Icon: AlertTriangle

5. **Externe Omstandigheden (External Factors)** - Purple
   - External circumstances forced discharge
   - Unplanned due to external factors
   - Icon: AlertTriangle

6. **Anders (Other)** - Gray
   - Other reasons not covered above
   - Icon: FileText

#### Discharge Status Types
- **In Behandeling** (In Progress): Amber
  - Discharge process started but not yet completed
  - Waiting for evaluation report and/or closing report
  - "Afronden" (Complete) button available

- **Afgerond** (Completed): Green
  - Discharge process fully completed
  - All reports submitted
  - Client record marked as discharged
  - "Bewerken" (Edit) button available

#### Client Information Displayed

Each discharged client card shows:

**Client Details:**
- Full name (first name, last name)
- Reason for discharge (badge with icon and color)
- Discharge status (badge with color)
- Discharge date
- Coordinator name
- Location name

**Reports Status:**
- **Evaluatie** (Evaluation Report):
  - Green badge with checkmark: Report exists and complete
  - Red badge with triangle: Report missing or incomplete

- **Afsluiting** (Closing Report):
  - Green badge with checkmark: Closing report exists
  - Red badge with triangle: Closing report missing

**Additional Information:**
- **Zorgtype**: Care type (Beschermd Wonen, Begeleid Zelfstandig, etc.)
- **Verwijzende Organisatie**: Referring organization (if available)
- **Contact**: Phone number (if available)

**Report Download:**
- "Rapport" (Report) button
- Enabled only when both reports are available
- Downloads combined discharge report (PDF)
- Disabled if reports missing

**Action Buttons (In Progress status):**
- **Afronden** (Complete): Opens dialog to finalize discharge
  - Submit evaluation report
  - Submit closing report
  - Upload documents
  - Set status to completed

**Action Buttons (Completed status):**
- **Bewerken** (Edit): Opens dialog to view/edit details
- **Details**: View full discharge details

#### Filtering and Search
- **Search**: Search by client name
- **Reason Filter**: Filter by discharge reason
  - All reasons
  - Specific reason types with color indicators
- **Status Filter**: Filter by discharge status (In Progress / Completed)
- Pagination support for large lists

#### Best Practices Tip Box
- Red/Orange gradient box at bottom
- "Uitstroom Best Practices" title
- Recommendations:
  1. Complete care closing report within 30 days of discharge
  2. Always include evaluation report from care journey
  3. Add recommendations for aftercare
  4. Complete reports improves care quality for future clients

#### Start Discharge Dialog

Triggers the discharge process for a client:

**Form Fields:**
- **Client Selection**: Select from clients currently in care
- **Uitstroomdatum (Discharge Date)**: Date picker for discharge
- **Reden voor Uitstroom (Discharge Reason)**: Dropdown with 6 options
  - Volgens Plan (According to Plan)
  - In Overeenstemming (Mutual Agreement)
  - Eenzijdig Cliënt (Client Initiated)
  - Eenzijdig Aanbieder (Provider Initiated)
  - Externe Omstandigheden (External Factors)
  - Anders (Other)

**Process:**
- Submit creates discharge record with "in_progress" status
- Client moves from "In Zorg" to "Uitstroom" list
- Discharge appears as "In Behandeling" status

#### Edit Discharge Dialog (UitstroomDialog)

View and edit basic discharge information:

**Displayed Information:**
- Client name
- Discharge date (read-only)
- Discharge reason (read-only, with icon and color)
- Discharge status (In Behandeling / Afgerond)
- Coordinator name
- Report status (compleet/ontbrekend for both reports)

**Action:**
- View discharge details
- Can view and edit (but status changes in separate Complete dialog)

#### Complete Discharge Dialog (CompleteDischargeDialog)

Finalize discharge with required reports:

**Client Information Display:**
- Client name
- Discharge date
- Reason for discharge with label and icon

**Report Submission Forms:**

1. **Evaluatie Rapport (Evaluation Report)** - Text area (minimum 10 characters)
   - Final evaluation from entire care period
   - Goals achieved, challenges, outcomes
   - Required to complete discharge

2. **Afsluitrapport (Closing Report)** - Text area (minimum 10 characters)
   - Summary of care period
   - Recommendations for aftercare
   - Final notes and observations
   - Required to complete discharge

**Document Upload:**
- Upload files for reports
- Support multiple files
- Shows uploaded files with:
  - File name
  - Upload status (loading/uploaded/error)
  - Remove button
- File types accepted: PDF, DOC, DOCX, JPG, PNG, etc.

**Actions:**
- **Opslaan (Save)**:
  - Updates discharge record with reports and documents
  - Changes status from "in_progress" to "completed"
  - Files are associated with the discharge
  - Success notification

- **Annuleren** (Cancel):
  - Closes dialog without saving
  - Status remains "in_progress"

#### Export Functionality
- **Export naar Excel**: Export all filtered discharges to Excel
- **Export naar PDF**: Export all filtered discharges to PDF
- Includes: Client name, BSN, discharge date, reason, status, coordinator, location, care type, report status

### Data Entities

#### DischargedClient
- **id**: Unique identifier
- **bsn**: Dutch social security number
- **firstName**: Client's first name
- **lastName**: Client's last name
- **dateOfBirth**: Date of birth
- **gender**: male | female | other
- **phoneNumber**: Phone number
- **careType**: protected_living | semi_independent_living | independent_assisted_living | ambulatory_care
- **careStartDate**: When care period began
- **dischargeDate**: When care ended (discharge date)
- **dischargeStatus**: in_progress | completed
- **reasonForDischarge**: treatment_completed | terminated_by_mutual_agreement | terminated_by_client | terminated_by_provider | terminated_due_to_external_factors | other
- **coordinatorId**: ID of coordinator
- **coordinatorFirstName**: Coordinator's first name
- **coordinatorLastName**: Coordinator's last name
- **locationId**: ID of location
- **locationName**: Name of location
- **referringOrgName**: Name of referring organization
- **evaluationReport**: Text of final evaluation report (null if not completed)
- **closingReport**: Text of closing report (null if not completed)

#### DischargeStats
- **totalCount**: Total number of discharges
- **completedDischarges**: Number of discharges completed according to plan
- **prematureDischarges**: Number of discharges that ended prematurely
- **averageDaysInCare**: Average number of days clients spent in care
- **dischargeCompletionRate**: Percentage of discharges that were completed as planned
- **countsByStatus**:
  - in_progress: Number of discharges currently in progress
  - completed: Number of fully completed discharges

#### DischargeReason
- **treatment_completed**: Care completed as planned
- **terminated_by_mutual_agreement**: Mutual agreement to end
- **terminated_by_client**: Client initiated termination
- **terminated_by_provider**: Provider initiated termination
- **terminated_due_to_external_factors**: External factors forced termination
- **other**: Other reasons

#### DischargeStatus
- **in_progress**: Discharge started but not yet completed
- **completed**: Discharge fully completed with all reports

### Workflow Context

1. **Client in Care**: Client actively receiving care (In Zorg page)
2. **Care End Approaching**: Care end date approaching (from In Zorg page)
3. **Start Discharge**: Coordinator initiates discharge process
   - Select client from in-care list
   - Set discharge date
   - Select discharge reason
   - Record created with "in_progress" status
   - Client appears in Uitstroom page
4. **Discharge In Progress**: Status is "In Behandeling"
   - Coordinator collects final evaluation data
   - Prepares closing report
   - Uploads supporting documents
   - Process can take time (reports may be incomplete initially)
5. **Complete Discharge**: Coordinator submits final reports
   - Evaluation report: Summary of entire care journey
   - Closing report: Summary and aftercare recommendations
   - Status changes to "Afgerond" (completed)
   - Download combined discharge report available
6. **Archived**: Discharge record kept for quality assessment and historical analysis

### User Actions
- Start new discharge process
- Edit discharge details
- Complete discharge with evaluation report
- Complete discharge with closing report
- Upload supporting documents
- Download individual discharge reports
- Export all discharges to Excel/PDF
- Filter by reason and status
- Search clients
- Monitor completion status of pending discharges
- View discharge history and patterns

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Discharges This Month**: Number of clients discharged this month
2. **Discharges This Year**: Total discharges in current year
3. **Average Care Duration**: Mean days in care (important for capacity planning)
4. **Planned Completion Rate**: Percentage of discharges that completed according to plan
5. **Pending Closings**: Number of discharges in "in_progress" status
6. **Discharge Reasons Distribution**: Breakdown by reason type
7. **Care Quality Indicators**: Based on evaluation reports
8. **Premature Discharges**: Number and percentage of early terminations
9. **Report Completion Rate**: Percentage of discharges with complete reports
10. **Aftercare Recommendations**: Track follow-up actions

**Potential Dashboard Widgets:**
- Discharge overview (total this month/year)
- Discharge reasons breakdown (pie chart)
- Average care duration trend
- Planned vs Premature ratio
- Pending discharges list (require action)
- Recent discharges
- Care quality indicators from evaluation reports
- Discharge timeline
- Top reasons for premature discharge
- Coordinator with most discharges

**Critical Alerts:**
- High number of premature discharges (indicates quality issues)
- Pending discharges > 30 days old (stalled processes)
- Discharges without reports (quality concerns)
- Sudden increase in client-initiated terminations
- Low planned completion rate
- High provider-initiated terminations
- External factors causing many discharges

---

## 8. Incidenten (Incidents) Page

**Location:** `/incidenten`

### Purpose
The Incidenten page manages and tracks all incidents that occur with clients during care. This is critical for safety monitoring, quality assurance, legal compliance, and identifying patterns to improve care quality and prevent future incidents.

### Key Features

#### Statistics Overview
The page displays 4 key metrics at top:

1. **Totaal Incidenten**: Total number of recorded incidents
   - Shows all incidents (100%)
   - Orange gradient background

2. **Ernst Verdeling (Severity Distribution)**: Breakdown by severity:
   - **Laag** (Low/Minor): Green - Minor incidents, minimal impact
   - **Middel** (Moderate): Yellow - Moderate incidents, moderate impact
   - **Hoog** (Severe): Red - Severe incidents, high impact

3. **Status Verdeling (Status Distribution)**: Current investigation status:
   - **Nieuw** (New): Blue - Just reported, not yet investigated
   - **In Onderzoek** (Under Investigation): Amber - Being investigated
   - **Afgerond** (Completed): Green - Investigation completed

4. **Type Verdeling (Type Distribution)**: Incident types with progress bars:
   - Agressie (Aggression)
   - Medisch (Medical Emergency)
   - Veiligheid (Safety Concern)
   - Ongewenst (Unwanted Behavior)
   - Anders (Other)
   - Each shows count and percentage bar

#### Incident Types (with icons, colors, gradients)

1. **Agressie** (Aggression) - Red gradient
   - Aggressive behavior or incidents
   - Icon: AlertTriangle
   - Color: red-400
   - Gradient: from-red-500/20 to-orange-500/20

2. **Medisch Noodgeval** (Medical Emergency) - Blue gradient
   - Medical emergencies
   - Icon: Pill
   - Color: blue-400
   - Gradient: from-blue-500/20 to-cyan-500/20

3. **Veiligheid** (Safety Concern) - Orange gradient
   - Safety-related concerns
   - Icon: Shield
   - Color: orange-400
   - Gradient: from-orange-500/20 to-amber-500/20

4. **Ongewenst Gedrag** (Unwanted Behavior) - Purple gradient
   - Unwanted or problematic behaviors
   - Icon: Activity
   - Color: purple-400
   - Gradient: from-purple-500/20 to-pink-500/20

5. **Anders** (Other) - Gray gradient
   - Other types not covered above
   - Icon: HelpCircle
   - Color: muted-foreground
   - Gradient: from-muted/20 to-muted/20

#### Incident Severity (with colors and variants)
- **Laag** (Minor): Green
  - Minimal impact
  - Variant: "outline"
  - Badge style: Green with green border

- **Middel** (Moderate): Yellow/Amber
  - Moderate impact
  - Variant: "secondary"
  - Badge style: Amber with amber border

- **Hoog** (Severe): Red
  - Severe impact
  - Variant: "destructive"
  - Badge style: Red with red border

#### Incident Status (with colors and variants)
- **Nieuw** (Pending/New): Blue
  - Incident just reported
  - Variant: "default"
  - Not yet investigated
  - Badge style: Blue with blue border

- **In Onderzoek** (Under Investigation): Amber
  - Being actively investigated
  - Variant: "secondary"
  - In progress
  - Badge style: Amber with amber border

- **Afgerond** (Completed): Green
  - Investigation complete
  - Variant: "outline"
  - Badge style: Green with green border

#### Incident Information Displayed

Each incident card shows:

**Header Section:**
- Client full name
- Incident type badge (with icon and color)
- Severity badge (with color)
- Status badge (with color)
- Incident date and time
- Location name

**Details Section:**
- **Coördinator**: Assigned coordinator name
- **Beschrijving**: Incident description (truncated to 3 lines)
  - Displayed in gray box
- **Andere Betrokkenen** (Other Parties): 
  - Other people involved in the incident
  - Only shown if data exists
- **Genomen Actie** (Action Taken):
  - What actions were taken
  - Displayed in gray box
  - Required field

**Severity Sidebar:**
- Left border color indicates severity:
  - Green border for minor
  - Yellow border for moderate
  - Red border for severe

#### Incident Dialog (Create/Edit)

**Form Fields:**

**Client Selection:**
- Search and select from clients in care
- Shows client name when selected
- Required field
- Auto-complete search functionality

**Date & Time:**
- **Datum (Date)**: Date picker for incident date
- **Tijd (Time)**: Time input (HH:MM format)
- Both required
- Defaults to current date/time

**Incident Classification:**
- **Type Incident**: Dropdown with 5 types
  - Agressie
  - Medisch Noodgeval
  - Veiligheid
  - Ongewenst Gedrag
  - Anders
  - Required field

- **Ernst** (Severity): Dropdown with 3 levels
  - Laag (Minor)
  - Middel (Moderate)
  - Hoog (Severe)
  - Required field

- **Status**: Dropdown with 3 options
  - Nieuw (Pending)
  - In Onderzoek (Under Investigation)
  - Afgerond (Completed)
  - Required field

**Location & People:**
- **Locatie**: Search and select from locations
  - Required field
  
- **Coördinator**: Search and select from employees
  - Required field

- **Andere Betrokkenen** (Optional):
  - Text area for other parties involved
  - Optional field

**Description:**
- **Beschrijving van Incident**: Text area
  - Detailed description of what happened
  - Minimum 20 characters
  - Required field

**Action Taken:**
- **Beschrijf de genomen actie**: Text area
  - What actions were taken in response
  - Minimum 10 characters
  - Required field

**Actions:**
- **Opslaan** (Save):
  - Creates new incident or updates existing
  - Shows loading state during submission
  - Success notification on completion

- **Annuleren** (Cancel):
  - Closes dialog without saving
  - Form reset on next open

#### Delete Incident
- **Verwijder** (Delete) button on incident cards
- Opens confirmation dialog:
  - Title: "Incident verwijderen"
  - Description: "Weet je zeker dat je dit incident wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
  - Shows client name for confirmation
  - Requires confirmation before deletion

#### Filtering and Search
- **Search**: Search by client name
- **Type Filter**: Filter by incident type
  - Alle types (All types)
  - Each type with icon and color
  
- **Ernst Filter** (Severity): Filter by severity
  - Alle ernst (All severity levels)
  - Each severity with color indicator
  
- **Status Filter**: Filter by status
  - Alle statussen (All statuses)
  - Each status with color indicator
- Pagination support for large lists

#### Export Functionality
- **Export naar Excel**: Export all filtered incidents to Excel
- **Export naar PDF**: Export all filtered incidents to PDF
- Includes: Client name, Date, Time, Type, Severity, Status, Location, Coordinator, Description, Action Taken

### Data Entities

#### Incident
- **id**: Unique identifier
- **clientId**: ID of client involved
- **clientFirstName**: Client's first name
- **clientLastName**: Client's last name
- **incidentDate**: Date of incident (ISO date string)
- **incidentTime**: Time of incident (HH:MM format)
- **incidentType**: aggression | medical_emergency | safety_concern | unwanted_behavior | other
- **incidentSeverity**: minor | moderate | severe
- **locationId**: ID of location where incident occurred
- **locationName**: Name of location
- **coordinatorId**: ID of coordinator handling incident
- **coordinatorFirstName**: Coordinator's first name
- **coordinatorLastName**: Coordinator's last name
- **incidentDescription**: Description of incident
- **actionTaken**: Description of actions taken
- **otherParties**: Other parties involved (optional)
- **status**: pending | under_investigation | completed
- **createdAt**: When incident was recorded

#### IncidentStats
- **totalCount**: Total incidents
- **countsBySeverity**: Breakdown by severity
  - minor: Count of minor incidents
  - moderate: Count of moderate incidents
  - severe: Count of severe incidents
- **countsByStatus**: Breakdown by status
  - pending: Count of new incidents
  - underInvestigation: Count under investigation
  - completed: Count of completed investigations
- **countsByType**: Breakdown by type
  - aggression: Count of aggression incidents
  - medicalEmergency: Count of medical emergencies
  - safetyConcern: Count of safety concerns
  - unwantedBehavior: Count of unwanted behavior incidents
  - other: Count of other incident types

### Workflow Context

1. **Client in Care**: Client actively receiving care
2. **Incident Occurs**: Something happens requiring documentation
3. **Incident Reported**: Staff member reports incident:
   - Select client involved
   - Set date and time
   - Classify type (aggression, medical, safety, behavior, other)
   - Assess severity (minor, moderate, severe)
   - Describe what happened
   - Document actions taken
   - Note other parties involved
   - Set initial status (usually "Nieuw" / pending)
4. **Investigation**: Incident investigation process:
   - Status changes to "In Onderzoek" (under investigation)
   - Additional information gathered
   - Root cause analysis conducted
   - Corrective actions determined
5. **Investigation Complete**: Investigation concludes:
   - Status changes to "Afgerond" (completed)
   - Final documentation saved
   - Lessons learned recorded
6. **Pattern Analysis**: Management reviews incident data:
   - Identify trends and patterns
   - Spot recurring issues
   - Implement preventive measures
   - Improve care quality
7. **Reporting**: Incident data used for:
   - Quality reports
   - Compliance documentation
   - Safety meetings
   - Process improvements

### User Actions
- Create new incident
- Edit existing incident
- Delete incident (with confirmation)
- Change incident status (pending → investigation → completed)
- Search incidents
- Filter by type, severity, status
- View incident details
- Export incident data to Excel/PDF
- Monitor investigation status

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Total Incidents This Month**: New incidents reported this month
2. **Total Incidents This Year**: Annual incident count
3. **Severe Incidents**: Count of severe/high-severity incidents
4. **Pending Investigations**: Incidents awaiting investigation
5. **Average Resolution Time**: Time from report to completion
6. **Incidents by Type**: Breakdown showing most common issues
7. **Incidents by Severity**: Distribution of incident impact
8. **Open Incidents** (New + Under Investigation): Requiring action
9. **Top Clients with Incidents**: Most frequently involved clients
10. **Incident Trends**: Month-over-month changes

**Potential Dashboard Widgets:**
- Incident overview (total, severity breakdown)
- Type distribution chart (pie/donut)
- Severity distribution chart
- Status tracking (new, investigating, completed)
- Recent incidents list (last 5-10)
- Pending investigations list
- Incident trend chart (monthly)
- Top incident types
- Severe incidents alert (requires immediate attention)
- Location-based incident map/list

**Critical Alerts:**
- High number of severe incidents
- Many pending investigations (>7 days old)
- Specific clients with frequent incidents
- Increase in medical emergencies
- Trend of aggression incidents
- Locations with high incident rates
- Incident types with high recurrence
- Under-investigated incidents taking too long

---

## 9. Hoofdaanbieder (Main Providers) Page

**Location:** `/hoofdaanbieder`

### Purpose
The Hoofdaanbieder page manages referring organizations that send clients to your care facility. These are external partners (municipalities, healthcare providers, social services, etc.) that refer potential clients for care. This page tracks relationships, communication history, and client volume from each organization.

### Key Features

#### Statistics Overview
The page displays 4 key metrics at top:

1. **Totaal Organisaties**: Total number of registered referring organizations
   - Label: "Geregistreerde partners" (Registered partners)
   - Shows all partnerships in system
   - Indigo background

2. **Actieve Organisaties**: Number of organizations with active clients in care
   - Label: "Met klanten in zorg" (With clients in care)
   - Shows how many orgs have current clients
   - Green background

3. **Wachtlijst Organisaties**: Number of organizations with clients on waiting list
   - Label: "Met wachtende klanten" (With waiting clients)
   - Shows how many orgs have clients in queue
   - Amber/yellow background

4. **Totaal Verwezen**: Total number of clients referred by all organizations
   - Label: "Totaal aantal cliënten" (Total number of clients)
   - Sum of all clients from all organizations (in care + waiting list + discharged)
   - Blue background

#### Organization Information Displayed

Each organization entry shows:

**Organization Details:**
- Organization name
- Creation date (Aangemaakt)
- Building icon (indigo)

**Contact Information:**
- **Contactpersoon** (Contact Person): Primary contact person at organization
- **Telefoon** (Phone): Contact phone number with phone icon (blue)
- **Email** (Email): Contact email address with mail icon (green)

**Client Statistics (3 badges):**
- **In Zorg**: Number of clients currently in care (green badge with users icon)
- **Wachtlijst**: Number of clients on waiting list (amber badge with clock icon)
- **Uitgestroomd**: Number of clients discharged (blue badge with checkmark icon)
- **Totaal**: Total clients from this organization (all three combined)

**Table Format:**
4 columns:
1. **Organisatie**: Name, icon, creation date
2. **Contactgegevens**: Person, phone, email details
3. **Cliënten Statistieken**: Client counts by status
4. **Acties** (Actions): Edit and details buttons

#### Referring Organization Dialog (Create/Edit)

**Form Fields:**

**Organization Information:**
- **Naam organisatie** (Organization Name): Text input (required)
  - Must not be empty
  - Name of referring organization

**Contact Information:**
- **Contactpersoon**: Text input (required)
  - Primary contact person name
  - Key person for communication

- **Telefoon**: Text input (optional)
  - Contact phone number
  - For quick communication

- **Email**: Text input (required)
  - Contact email address
  - Must not be empty
  - For official correspondence

**Success Message:**
- Green checkmark animation
- Displayed after successful save
- Messages:
  - Create: "{Naam} is toegevoegd aan het systeem." (Added to system)
  - Edit: "{Naam} is bijgewerkt." (Updated)

**Form Actions:**
- **Opslaan** (Save):
  - Creates new organization or updates existing
  - Validates required fields (name, email)
  - Shows loading state during submission
  - Displays error if validation fails
  
- **Annuleren** (Cancel):
  - Closes dialog without saving
  - Form reset on next open

#### Organization Client Tracking

When organizations are requested with `includeCounts: true`, the response includes:
- **inCareCount**: Number of current in-care clients from this org
- **waitingListCount**: Number of waiting list clients from this org
- **dischargedCount**: Number of discharged clients from this org

These counts update automatically as clients move through the care lifecycle.

#### Relationship Management Best Practices

Tip box at bottom of page:
**Relatiebeheer Tips** (Relationship Management Tips)
- "Houd contactgegevens actueel bij wisseling van contactpersoon" (Keep contact details current when contact person changes)
- "Volg doorverwijzingen en wachtlijstaantallen voor capaciteitsplanning" (Monitor referrals and waiting list counts for capacity planning)
- "Monitor uitstroomcijfers per organisatie voor kwaliteitsanalyse" (Monitor discharge figures per organization for quality analysis)

#### Filtering and Search
- **Search**: Search by organization name
- Debounced search (500ms delay) for performance
- Pagination support (20 items per page)

#### Export Functionality
- **Export naar Excel**: Export all filtered organizations to Excel
- **Export naar PDF**: Export all filtered organizations to PDF
- Includes: Organization name, contact person, phone, email, client counts, creation date

### Data Entities

#### ReferringOrganization
- **id**: Unique identifier
- **name**: Organization name
- **contactPerson**: Primary contact person
- **phoneNumber**: Contact phone number
- **email**: Contact email
- **inCareCount**: Number of current in-care clients (when requested)
- **waitingListCount**: Number of waiting list clients (when requested)
- **dischargedCount**: Number of discharged clients (when requested)
- **createdAt**: When organization was registered
- **updatedAt**: When organization was last modified

#### CreateReferringOrgRequest
- **name**: Organization name (required)
- **contactPerson**: Contact person name (required)
- **phoneNumber**: Phone number (optional)
- **email**: Email address (required)

#### UpdateReferringOrgRequest
- **name**: Organization name (optional)
- **contactPerson**: Contact person name (optional)
- **phoneNumber**: Phone number (optional)
- **email**: Email address (optional)

#### ReferringOrgStats
- **totalOrgs**: Total number of organizations
- **orgsWithInCareClients**: Number of organizations with clients in care
- **orgsWithWaitlistClients**: Number of organizations with clients on waiting list
- **totalClientsReferred**: Total number of clients referred by all organizations

### Workflow Context

1. **Partnership Established**: External organization is registered as referring partner
   - Basic contact information collected
   - Relationship established
   - Organization can now refer clients

2. **Registration Referral**: Organization sends registration for new client
   - Registration created with organization link (from Aanmeldingen page)
   - Organization counted as referring source

3. **Intake Referral**: Client completes intake
   - Intake records referring organization
   - Client moves to waiting list or in care
   - Organization's client counts increase

4. **Ongoing Referrals**: Organization continues referring clients
   - Multiple registrations from same organization
   - Client volume tracked per organization
   - Relationship strength measured by referral count

5. **Client Lifecycle Tracking**: As clients progress:
   - Client moves to in care → Organization's "inCareCount" increases
   - Client moves to waiting list → Organization's "waitingListCount" increases
   - Client is discharged → Organization's "dischargedCount" increases
   - Total = in-care + waiting-list + discharged

6. **Relationship Maintenance**:
   - Contact person changes → Organization record updated
   - Phone/email changes → Record updated
   - Regular communication tracked
   - Partnership quality assessed

### User Actions
- Create new referring organization
- Edit existing organization (update contact info)
- View organization details
- Search organizations by name
- Monitor client counts per organization
- Export organization list to Excel/PDF
- Track referral patterns and volumes
- Maintain current contact information

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Active Partnerships**: Number of organizations with current clients
2. **Total Organizations**: All registered referring partners
3. **Top Referring Organizations**: Organizations with most referrals
4. **Average Clients per Organization**: Client volume distribution
5. **New Organizations This Month**: Recently added partners
6. **Total Referred Clients**: All clients from all organizations
7. **Referral Trends**: Monthly/quarterly referral volumes
8. **Partnership Quality**: Organizations with high client completion rates
9. **Waiting List Distribution**: Organizations with most waiting clients
10. **Inactive Partners**: Organizations without recent referrals

**Potential Dashboard Widgets:**
- Organization overview (total, active, inactive)
- Top 5 referring organizations (by client volume)
- Client distribution per organization (bar chart)
- Referral trend chart (monthly)
- Partnership health indicators
- New partners this month
- Organizations with high waiting list counts
- Client completion rate by organization
- Contact information at a glance
- Partnership duration tracking

**Critical Alerts:**
- Organizations with outdated contact information (no updates in 6+ months)
- Partners with zero referrals in extended period (inactive)
- Organizations with extremely low completion rates (quality concerns)
- Single organizations dominating referrals (dependency risk)
- Missing contact information
- Organizations with high waiting list churn

---

## 10. Capaciteit (Capacity) Page

**Location:** `/capaciteit`

### Purpose
The Capaciteit page manages all care locations and their capacity utilization. This is critical for capacity planning, resource allocation, and ensuring the facility can meet client demand across multiple locations. It tracks bed/room capacity, current occupancy, and availability in real-time.

### Key Features

#### Critical Alert (When All Full)

Red alert banner appears when all locations are at capacity:
- **Title**: "Alle plaatsen bezet" (All places occupied)
- **Description**: "Er zijn momenteel geen beschikbare plaatsen op alle locaties. Nieuwe aanmeldingen kunnen op de wachtlijst worden geplaatst."
- **Action Button**: "Naar Wachtlijst" - Navigation to waiting list page
- Background: Destructive red background
- Icon: AlertTriangle

This alert only appears when `totalAvailable === 0` and `totalCapacity > 0`.

#### Statistics Overview
The page displays 3 key metrics at top:

1. **Totaal Capaciteit**: Total capacity across all locations
   - Label: "Plaatsen totaal" (Total places)
   - Sum of all location capacities
   - Blue background

2. **Bezettingsgraad**: Occupancy rate across all locations
   - Shows percentage (e.g., "85%")
   - Animated progress bar showing percentage
   - Purple gradient progress bar (from-purple-500 to-pink-500)
   - Purple background
   - Formula: `(totalOccupied / totalCapacity) * 100`

3. **Beschikbare Plaatsen**: Available spots across all locations
   - Color changes based on availability:
     - Green: Plenty of available spots
     - Orange: Limited availability (≤10 spots total)
     - Red: No available spots (0 spots)
   - Label: "Direct beschikbaar" (Immediately available)
   - Green/Orange/Red background accordingly

#### Location Information Displayed

Each location card shows:

**Location Details:**
- Location name
- Avatar with building icon
- Address with MapPin icon
- Postal code

**Capacity Statistics (3 columns):**

1. **Capaciteit** (Capacity):
   - Total capacity (number of places)
   - Label: "Totaal plaatsen" (Total places)

2. **Bezet** (Occupied):
   - Number of occupied places
   - Percentage occupied (calculated)
   - Animated progress bar:
     - Orange gradient (from-amber-500 to-orange-500)
     - Shows occupancy percentage
   - Orange text for count

3. **Beschikbaar** (Available):
   - Number of available places (capacity - occupied)
   - Color-coded based on availability:
     - **Green**: Ample available spots
     - **Orange**: Limited availability (≤2 spots available)
     - **Red**: Full (0 spots available)
   - Status label:
     - "Voldoende plaatsen" (Sufficient places) - Green
     - "Zeer beperkt" (Very limited) - Orange
     - "Geen plaatsen" (No places) - Red

**Location Card Visual Indicators:**
- Hover effect: Card lifts slightly
- Border color: Changes to purple when hovered
- Animation: Smooth transitions for all elements
- Progress bars: Animate on load

#### Create Location Dialog

**Form Fields:**
- **Naam locatie** (Location Name): Text input (required)
- **Postcode** (Postal Code): Text input (required)
- **Adres** (Address): Text input (required)
- **Capaciteit** (Capacity): Number input (required)
  - Total number of places at this location
  - Starts at 0 occupied

**Validation:**
- All fields required
- Shows error if any field is empty: "Vul alle verplichte velden in"

**Actions:**
- **Aanmaken** (Create):
  - Creates new location
  - Sets occupied count to 0
  - Shows success or error alert
  
- **Annuleren** (Cancel):
  - Closes dialog without saving
  - Form reset on next open

#### Edit Location Dialog

**Form Fields:**
- **Naam locatie** (Location Name): Text input (editable)
- **Postcode** (Postal Code): Text input (editable)
- **Adres** (Address): Text input (editable)
- **Capaciteit** (Capacity): Number input (editable)
- **Bezet** (Occupied): Number input (editable)
  - Can manually adjust occupancy count
  - Typically auto-updated from client movements

**Actions:**
- **Opslaan** (Save):
  - Updates existing location
  - Shows loading state during submission
  - Displays error if update fails
  
- **Annuleren** (Cancel):
  - Closes dialog without saving
  - Changes discarded

#### Delete Location

**Delete Confirmation Dialog:**
- **Title**: "Locatie Verwijderen" (Delete Location)
- **Description**: "Weet je zeker dat je de locatie '{location name}' wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt." (Are you sure you want to delete this location? This action cannot be undone.)
- **Buttons**:
  - **Annuleren** (Cancel): Closes dialog
  - **Verwijderen** (Delete): Permanently deletes location
    - Shows "Bezig..." (Deleting...) during deletion
    - Disabled while deleting

**Validation:**
- Cannot delete location with active clients (server-side validation)
- Error message if deletion fails

#### Filtering and Search
- **Search**: Search by:
  - Location name
  - Address
  - Postal code
- Debounced search (300ms delay) for performance
- Pagination support (10 items per page)

### Data Entities

#### Location
- **id**: Unique identifier
- **name**: Location name
- **postalCode**: Postal code
- **address**: Street address
- **capacity**: Total capacity (number of places)
- **occupied**: Number of currently occupied places

#### CreateLocationRequest
- **name**: Location name (required)
- **postalCode**: Postal code (required)
- **address**: Street address (required)
- **capacity**: Total capacity (required)
- **occupied**: Initial occupied count (typically 0 for new locations)

#### UpdateLocationRequest
- **name**: Location name (optional)
- **postalCode**: Postal code (optional)
- **address**: Street address (optional)
- **capacity**: Total capacity (optional)
- **occupied**: Current occupied count (optional)

#### CapacityStats
- **totalCapacity**: Sum of all location capacities
- **capacityUsed**: Sum of all occupied places
- **freeCapacity**: Total available places (totalCapacity - capacityUsed)

### Derived Statistics

**Calculated per Location:**
- **Available**: `capacity - occupied`
- **Occupancy Rate**: `(occupied / capacity) * 100` (percentage)
- **Is Critical**: `available ≤ 2`
- **Is Full**: `available === 0`

**Calculated Overall:**
- **Total Capacity**: Sum of all location capacities
- **Total Occupied**: Sum of all occupied places
- **Total Available**: Total Capacity - Total Occupied
- **Occupancy Rate**: `(Total Occupied / Total Capacity) * 100` (percentage)
- **All Full**: `Total Available === 0 && Total Capacity > 0`
- **Limited Capacity**: `Total Available ≤ 10`

### Workflow Context

1. **Location Created**: New care location added to system
   - Capacity defined
   - Starts with 0 occupied
   - Can immediately accept clients

2. **Client Placement**: Client moved to in-care
   - Location's "occupied" count increments
   - Occupancy rate increases
   - Available spots decrease

3. **Capacity Management**:
   - Manual adjustments (edit dialog) for:
     - Capacity changes (renovations, expansions)
     - Occupancy corrections
   - Automatic updates via client lifecycle

4. **Monitoring**: Real-time tracking
   - Occupancy rate monitored
   - Critical alerts triggered
   - Capacity planning decisions made

5. **Full Capacity**: Location at maximum
   - "Beschikbaar" shows 0
   - Red indicator displayed
   - New clients cannot be placed

6. **All Locations Full**: System-wide capacity reached
   - Red alert banner displayed
   - No available spots anywhere
   - New registrations must go to waiting list

7. **Location Closure**: Location no longer in use
   - Location deleted
   - Capacity removed from total
   - Clients moved elsewhere

### User Actions
- Create new location
- Edit existing location (name, address, capacity, occupancy)
- Delete location (with confirmation)
- Search locations
- View capacity statistics per location
- View overall capacity statistics
- Monitor occupancy rates
- Check availability across all locations
- Navigate to waiting list when full

### Dashboard Relevance

**Key Metrics for Dashboard:**
1. **Overall Capacity**: Total available places across all locations
2. **Occupancy Rate**: Percentage of capacity utilized
3. **Available Spots**: Number of places available for new clients
4. **Critical Locations**: Locations with ≤2 available spots
5. **Full Locations**: Locations at 100% capacity
6. **Location Distribution**: Breakdown by location name and capacity
7. **Capacity Trends**: Changes in occupancy over time
8. **Capacity Utilization**: Efficiency of capacity usage
9. **Future Capacity Needs**: Projected capacity requirements

**Potential Dashboard Widgets:**
- Capacity overview (total, occupied, available)
- Overall occupancy rate with progress bar
- Available spots indicator (green/orange/red)
- Location capacity breakdown (bar chart)
- Critical locations list (≤2 available)
- Full locations list (0 available)
- Occupancy rate trend (line chart)
- Capacity utilization by location
- Capacity alerts (critical/full)
- Location efficiency ranking

**Critical Alerts:**
- All locations at full capacity (red alert banner)
- Locations with ≤2 available spots (near full)
- High occupancy rate (>90% system-wide)
- Single location approaching capacity
- Capacity not keeping up with demand
- Low utilization (<50% - resource waste)

---

*Next page to summarize: Rapportages (Reports)*
