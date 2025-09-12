// MongoDB initialization script
db = db.getSiblingDB("mcq_platform");

// Create collections with validation
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "createdAt"],
      properties: {
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "Email must be a valid email address",
        },
        createdAt: {
          bsonType: "date",
          description: "Created date is required",
        },
        lastLoginAt: {
          bsonType: "date",
        },
        isAdmin: {
          bsonType: "bool",
          description: "isAdmin must be a boolean",
        },
      },
    },
  },
});

db.createCollection("competitions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "mcqUrls", "startDate", "endDate", "createdBy"],
      properties: {
        title: {
          bsonType: "string",
          minLength: 1,
          description: "Title is required and must be a non-empty string",
        },
        description: {
          bsonType: "string",
        },
        mcqUrls: {
          bsonType: "array",
          items: {
            bsonType: "string",
            pattern: "^https://raw\\.githubusercontent\\.com/.*\\.md$",
            description: "URLs must be GitHub raw markdown files",
          },
          description: "mcqUrls must be an array of valid GitHub raw URLs",
        },
        startDate: {
          bsonType: "date",
          description: "Start date is required",
        },
        endDate: {
          bsonType: "date",
          description: "End date is required",
        },
        maxAttempts: {
          bsonType: "int",
          minimum: 1,
          maximum: 10,
          description: "Max attempts must be between 1 and 10",
        },
        isActive: {
          bsonType: "bool",
          description: "isActive must be a boolean",
        },
        createdBy: {
          bsonType: "objectId",
          description: "createdBy must be a valid ObjectId",
        },
      },
    },
  },
});

db.createCollection("userscores");
db.createCollection("otpsessions");
db.createCollection("quizdata");

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ isAdmin: 1 });

db.competitions.createIndex({ isActive: 1 });
db.competitions.createIndex({ startDate: 1, endDate: 1 });
db.competitions.createIndex({ createdBy: 1 });

db.userscores.createIndex({ userId: 1, competitionId: 1 }, { unique: true });
db.userscores.createIndex({ competitionId: 1, percentage: -1 });
db.userscores.createIndex({ userId: 1 });

db.otpsessions.createIndex({ email: 1 });
db.otpsessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

db.quizdata.createIndex({ url: 1 }, { unique: true });
db.quizdata.createIndex({ cacheExpiry: 1 }, { expireAfterSeconds: 0 });

print("Database initialized successfully!");
