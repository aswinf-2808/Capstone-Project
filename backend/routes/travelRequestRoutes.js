const express = require("express");
const router = express.Router();

const {
  createTravelRequest,
  getAllTravelRequests,
  getTravelRequestById,
  updateTravelRequest,
  deleteTravelRequest,
  arrangeTravelRequest,
} = require("../controllers/travelRequestController");

const upload = require("../config/multer");

const uploadFields = upload.fields([
  { name: "aadhar", maxCount: 1 },
  { name: "pan", maxCount: 1 },
  { name: "passport", maxCount: 1 },
]);

const arrangeFields = upload.fields([
  { name: "ticket", maxCount: 1 },
  { name: "hotel", maxCount: 1 },
]);

router.post("/", uploadFields, createTravelRequest);

router.get("/", getAllTravelRequests);

router.put("/:id/arrange", arrangeFields, arrangeTravelRequest);

router.get("/:id", getTravelRequestById);

router.put("/:id", uploadFields, updateTravelRequest);

router.delete("/:id", deleteTravelRequest);

module.exports = router;