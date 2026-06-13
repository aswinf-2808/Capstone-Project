const TravelRequest = require("../models/TravelRequest");

// Generate unique request ID
const generateRequestId = async () => {
  const lastRequest = await TravelRequest.findOne()
    .sort({ createdAt: -1 })
    .select("requestId");

  if (!lastRequest || !lastRequest.requestId) {
    return "TR1001";
  }

  const lastNumber = parseInt(
    lastRequest.requestId.replace("TR", "")
  );

  return `TR${lastNumber + 1}`;
};

// Create Travel Request
const createTravelRequest = async (req, res) => {
  try {
    const requestId = await generateRequestId();

    const documents = [];

    if (req.files) {
      if (req.files["aadhar"]) {
        documents.push({
          fileName: req.files["aadhar"][0].originalname,
          filePath: req.files["aadhar"][0].filename,
          documentType: "Aadhar",
        });
      }

      if (req.files["pan"]) {
        documents.push({
          fileName: req.files["pan"][0].originalname,
          filePath: req.files["pan"][0].filename,
          documentType: "PAN",
        });
      }

      if (req.files["passport"]) {
        documents.push({
          fileName: req.files["passport"][0].originalname,
          filePath: req.files["passport"][0].filename,
          documentType: "Passport",
        });
      }
    }

    const travelRequest = await TravelRequest.create({
      ...req.body,
      requestId,
      documents,
    });

    res.status(201).json({
      success: true,
      message: "Travel Request Created Successfully",
      travelRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Travel Requests
const getAllTravelRequests = async (req, res) => {
  try {
    const requests = await TravelRequest.find();

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Travel Request By Id
const getTravelRequestById = async (req, res) => {
  try {
    const request = await TravelRequest.findById(
      req.params.id
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Travel Request Not Found",
      });
    }

    res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Travel Request
const updateTravelRequest = async (req, res) => {
  try {
    const existingRequest = await TravelRequest.findById(
      req.params.id
    );

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Travel Request Not Found",
      });
    }

    const documents = [...existingRequest.documents];

    if (req.files) {
      if (req.files["aadhar"]) {
        const existingIndex = documents.findIndex(
          (d) => d.documentType === "Aadhar"
        );

        const newDoc = {
          fileName: req.files["aadhar"][0].originalname,
          filePath: req.files["aadhar"][0].filename,
          documentType: "Aadhar",
        };

        if (existingIndex >= 0) {
          documents[existingIndex] = newDoc;
        } else {
          documents.push(newDoc);
        }
      }

      if (req.files["pan"]) {
        const existingIndex = documents.findIndex(
          (d) => d.documentType === "PAN"
        );

        const newDoc = {
          fileName: req.files["pan"][0].originalname,
          filePath: req.files["pan"][0].filename,
          documentType: "PAN",
        };

        if (existingIndex >= 0) {
          documents[existingIndex] = newDoc;
        } else {
          documents.push(newDoc);
        }
      }

      if (req.files["passport"]) {
        const existingIndex = documents.findIndex(
          (d) => d.documentType === "Passport"
        );

        const newDoc = {
          fileName: req.files["passport"][0].originalname,
          filePath: req.files["passport"][0].filename,
          documentType: "Passport",
        };

        if (existingIndex >= 0) {
          documents[existingIndex] = newDoc;
        } else {
          documents.push(newDoc);
        }
      }
    }

    const request = await TravelRequest.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        documents,
      },
      {
        new: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Travel Request Updated Successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Travel Request
const deleteTravelRequest = async (req, res) => {
  try {
    const request = await TravelRequest.findByIdAndDelete(
      req.params.id
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Travel Request Not Found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Travel Request Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Arrange Travel Request
const arrangeTravelRequest = async (req, res) => {
  try {
    const existingRequest = await TravelRequest.findById(
      req.params.id
    );

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Travel Request Not Found",
      });
    }

    const documents = [...existingRequest.documents];

    if (req.files) {
      if (req.files["ticket"]) {
        documents.push({
          fileName: req.files["ticket"][0].originalname,
          filePath: req.files["ticket"][0].filename,
          documentType: "Flight Ticket",
        });
      }

      if (req.files["hotel"]) {
        documents.push({
          fileName: req.files["hotel"][0].originalname,
          filePath: req.files["hotel"][0].filename,
          documentType: "Hotel Booking",
        });
      }
    }

    let comments = existingRequest.comments;

    try {
      if (req.body.comments) {
        comments = JSON.parse(req.body.comments);
      }
    } catch (e) {
      comments = existingRequest.comments;
    }

    const request = await TravelRequest.findByIdAndUpdate(
      req.params.id,
      {
        status: "Travel Arranged",
        documents,
        comments,
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Travel Arranged Successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTravelRequest,
  getAllTravelRequests,
  getTravelRequestById,
  updateTravelRequest,
  deleteTravelRequest,
  arrangeTravelRequest,
};