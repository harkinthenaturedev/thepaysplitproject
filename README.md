 PaySplit Backend API

An automated salary allocation backend built with Node.js, Express.js and MongoDB.**

PaySplit is a backend system designed to automate the distribution of incoming salary payments based on user-defined allocation rules. Users can configure percentage-based and fixed-amount allocations to direct funds into savings or designated beneficiaries.

The system provides wallet management, allocation processing, transaction tracking and ledger recording.

Project status: Backend engineering assessment implementation. Payment processing and allocations currently operate in a sandbox simulation environment. No real bank transfers or external payment settlements are performed.
 Table of Contents
- Overview
- Technology Stack
- Core Features
- System Architecture
- Project Structure
- Installation and Setup
- Environment Configuration
- Running the Application 
- API Documentation
- Allocation Engine 
- Financial Data Handling
- Idempotency and Transaction Integrity idempotency and transaction integrity
- Testing
- Current Limitations
- Future Improvements
- Author

 Overview
PaySplit addresses the need for automated salary distribution by allowing users to define how incoming payments should be allocated.
Instead of manually transferring money into different destinations, users configure allocation rules that determine how incoming simulated salary payments are distributed.
 Example Scenario
Assume a user receives a simulated salary payment of **₦100,000** and has configured the following allocation rules:

| Allocation Rule | Allocation Type | Amount |
|---|---|---:|
| Monthly Savings Plan | 40% | ₦40,000 |
| Emergency Savings | Fixed | ₦20,000 |
| Remaining Wallet Balance | — | ₦40,000 |
| **Total** | | **₦100,000** |

The allocation engine calculates the applicable amounts, updates the wallet balance and records the corresponding transactions and ledger entries.

Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object data modelling |
| JSON Web Token (JWT) | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| Express Rate Limit | Request rate limiting |
| Postman | API testing |

Core Features
 1. Authentication and Authorization
- User registration and login.
- Secure password hashing with bcryptjs.
- JWT-based authentication.
- Protected API endpoints.
- Authentication middleware for user access control.
  2. Wallet Management
- Wallet creation and retrieval.
- Available balance tracking.
- Reserved balance tracking.
- Total received amount tracking.
- Total allocated amount tracking.
- Wallet balance updates during simulated allocation execution.
 3. Beneficiary Management
- Beneficiary management endpoints.
- Association of beneficiaries with user accounts.
- Support for beneficiary-based allocation rules.
 4. Allocation Rule Management
Users can configure allocation rules based on their preferences.
Supported allocation types:
- Percentage-based allocation: Calculates an allocation using a percentage of the incoming payment.
- Fixed-amount allocation: Allocates a predefined amount.
- Priority-based execution: Processes allocation rules according to their configured priority.
- Destination-based allocation: Supports savings and beneficiary destinations.
 5. Simulated Pay-in Processing
- Simulated incoming salary payments.
- Pay-in transaction creation.
- Wallet balance updates.
- Transaction references for tracking.
6. Automatic Allocation Engine
The allocation engine:
- Retrieves active allocation rules.
- Calculates percentage and fixed allocations.
- Processes rules according to priority.
- Validates allocation totals.
- Updates wallet balances.
- Creates allocation transactions.
- Records corresponding ledger entries.
- Prevents duplicate allocation of the same pay-in.

 7. Transaction History
- Retrieves user transaction history.
- Records simulated pay-ins and allocations.
- Tracks transaction references, amounts and statuses.
- Associates transactions with individual users.
 8. Ledger Management
- Records debit and credit entries.
- Tracks wallet and allocation movements.
- Maintains transaction-linked accounting records.
- Supports verification of simulated allocation entries.

#System Architecture
The application follows a modular backend architecture that separates responsibilities into different layers.
| Layer | Responsibility |
|---|---|
| Routes | Defines API endpoints |
| Controllers | Handles HTTP requests and responses |
| Middleware | Handles authentication and request protection |
| Services | Contains application and business logic |
| Models | Defines MongoDB schemas |
| Validators | Validates incoming request data |
| Configuration | Handles database connection |

 Allocation Execution Flow
1. A user receives a simulated salary payment.
2. The system records the pay-in transaction.
3. The wallet balance is updated.
4. The allocation engine retrieves active allocation rules.
5. Allocation amounts are calculated.
6. The system checks whether the pay-in has already been allocated.
7. An allocation transaction is created.
8. The wallet balance is updated.
9. Debit and credit ledger entries are recorded.
10. The system returns the allocation result.
    
 Project Structure

thepaysplitproject/
│
├── src/
│   ├── config/
│   │   └── database.js
│   │
│   ├── controllers/
│   │   ├── allocationController.js
│   │   ├── allocationRuleController.js
│   │   ├── authController.js
│   │   ├── beneficiaryController.js
│   │   ├── simulatedPayinController.js
│   │   ├── transactionController.js
│   │   ├── userController.js
│   │   └── walletController.js
│   │
│   ├── middlewares/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── AllocationRule.js
│   │   ├── Beneficiary.js
│   │   ├── Ledger.js
│   │   ├── Transaction.js
│   │   ├── User.js
│   │   └── Wallet.js
│   │
│   ├── routes/
│   │   ├── allocationRoutes.js
│   │   ├── allocationRuleRoutes.js
│   │   ├── authRoutes.js
│   │   ├── beneficiaryRoutes.js
│   │   ├── simulatedPayinRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── userRoutes.js
│   │   └── walletRoutes.js
│   │
│   ├── services/
│   │   ├── allocationExecutionService.js
│   │   ├── allocationService.js
│   │   ├── authService.js
│   │   ├── simulatedPayinService.js
│   │   └── transactionService.js
│   │
│   ├── validators/
│   │   └── authValidator.js
│   │
│   ├── app.js
│   └── server.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md

 Installation and Setup
Prerequisites
Ensure the following are installed:
- Node.js
- npm
- Git
- MongoDB Atlas account or a MongoDB instance
- Postman (for API testing)
 1. Clone the Repository

git clone https://github.com/harkinthenaturedev/thepaysplitproject.git
 2. Navigate to the Project Directory
bash
cd thepaysplitproject
 3. Install Dependencies
bash
npm install
 4. Configure Environment Variables
Create a `.env` file in the project root directory.
Configure the variables required by the application. Check the database configuration and server files for their exact names.
Typical configuration includes:
- MongoDB connection URI.
- JWT secret.
- Application port.
- Other required application settings.

Use your own credentials and keep the `.env` file private.
Never commit environment secrets or database credentials to GitHub.**
 5. Start the Development Server
bash
npm run dev
The API runs locally at:
text
http://localhost:5000
 API Documentation
The application exposes the following API route groups:
| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Wallet | `/api/wallet` |
| Beneficiaries | `/api/beneficiaries` |
| Allocation Rules | `/api/allocation-rules` |
| Allocations | `/api/allocations` |
| Transactions | `/api/transactions` |
| Simulated Pay-ins | `/api/dev/simulated-payins` |

 Important API Operations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/allocations/preview` | Preview allocation calculations |
| POST | `/api/allocations/execute` | Execute simulated allocations |
| GET | `/api/transactions` | Retrieve transaction history |
| GET | `/api/transactions/ledger` | Retrieve ledger entries |

Other operations are available through their respective route groups.
Authentication
Protected endpoints require a valid JWT access token.
Include the token in the request Authorization header:
```http
Authorization: Bearer YOUR_JWT_TOKEN
```

---

 Allocation Engine
The allocation engine processes active user-defined rules against an incoming simulated pay-in.
 Supported Allocation Types
Percentage-based allocation
Calculates an allocation as a percentage of the incoming payment.
Example:
- Incoming payment: ₦100,000
- Allocation percentage: 40%
- Allocation amount: ₦40,000

Fixed-amount allocation

Allocates a predefined amount.
Example:
- Incoming payment: ₦100,000
- Fixed allocation: ₦20,000
- Remaining balance after allocation: ₦80,000, before other rules.

 Allocation Priority
Allocation rules are processed according to their configured priority.
The system validates the calculated allocations against the incoming payment amount and available wallet balance.
 Financial Data Handling
To avoid floating-point precision errors, monetary amounts are stored as integer kobo rather than decimal naira values.

Examples:

| Amount in Naira | Amount in Kobo |
|---|---:|
| ₦1,000 | 100,000 |
| ₦20,000 | 2,000,000 |
| ₦40,000 | 4,000,000 |
| ₦100,000 | 10,000,000 |
All wallet and allocation calculations use integer monetary values.

 Idempotency and Transaction Integrity

PaySplit implements idempotency protection in the allocation execution service.

Before executing an allocation, the service checks whether the source pay-in has already been allocated.
This prevents the same pay-in from being processed repeatedly when an identical request is submitted again.
The allocation execution process also uses MongoDB transactions to keep related database operations consistent.
These operations include:
- Allocation transaction creation.
- Wallet balance updates.
- Ledger entry creation.
Testing
The backend was tested using Postman.
The following functionality was tested:
- User registration and login.
- JWT authentication.
- Wallet creation and balance retrieval.
- Simulated pay-in processing.
- Allocation rule creation and retrieval.
- Allocation preview.
- Automatic allocation execution.
- Transaction history retrieval.
- Ledger entry retrieval.
- Duplicate allocation protection.

Verified Allocation Scenario
A simulated pay-in of ₦100,000 was processed using two allocation rules:

| Description | Amount |
|---|---:|
| Monthly Savings Plan | ₦40,000 |
| Emergency Savings | ₦20,000 |
| Total Allocated | ₦60,000 |
| Remaining Wallet Balance | ₦40,000 |
A repeated allocation request returned the existing allocation transaction rather than executing the allocation again.

---

Current Limitations
The current implementation is a backend assessment prototype.

The following capabilities are not implemented:
- Real bank transfers.
- External payment provider integration.
- Actual beneficiary settlement.
- Production payment webhook verification.
- Live salary detection.
- Production-grade reconciliation and settlement workflows.

All pay-ins and allocation movements are simulated internal operations.

 Future Improvements
Potential future enhancements include:

- External authentication provider integration.
- Payment gateway integration.
- Real beneficiary payout processing.
- Verified payment webhooks.
- Automated salary detection.
- Scheduled allocation execution.
- Withdrawal processing.
- Expanded automated testing.
- Monitoring and production observability.



Author
Backend Developer

GitHub: (https://github.com/harkinthenaturedev)
LinkedIn: (https://www.linkedin.com/in/saheed-sasere-0120b523a)



 License
Developed as part of a backend engineering assessment.

