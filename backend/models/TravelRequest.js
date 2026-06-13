const mongoose = require("mongoose");

const travelRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
    },

    employeeId: {
      type: String,
      required: true,
    },

    employeeName: {
      type: String,
      required: true,
    },

    department: {
      type: String,
      required: true,
    },

    managerName: {
      type: String,
      default: "",
    },

    projectName: {
      type: String,
      required: true,
    },

    reasonForTravel: {
      type: String,
      required: true,
    },

    bookingType: {
      type: String,
      enum: ["Flight", "Hotel", "Both"],
      required: true,
    },

    travelType: {
      type: String,
      enum: ["Domestic", "International"],
    },

    aadharNumber: {
      type: String,
      default: "",
    },

    passportNumber: {
      type: String,
      default: "",
    },

    travelDate: {
      type: Date,
    },

    daysOfStay: {
      type: Number,
      default: 0,
    },

    mealRequired: {
      type: String,
      enum: ["Lunch", "Dinner", "Both", ""],
      default: "",
    },

    mealPreference: {
      type: String,
      enum: ["Veg", "Non-Veg", ""],
      default: "",
    },

    status: {
      type: String,
      default: "Pending Manager Approval",
    },

    comments: [
      {
        commentedBy: String,
        role: String,
        comment: String,
        commentedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    documents: [
      {
        fileName: String,
        filePath: String,
        documentType: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "TravelRequest",
  travelRequestSchema
);