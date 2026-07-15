const express = require("express");
const router = express.Router();
const {
  uploadDataset,
  trainModel,
  getModels,
  getUsers,
  getAllPredictions,
} = require("../controllers/adminController");
const protect = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");
const upload = require("../middleware/upload");

// All admin routes require a valid JWT AND the "admin" role.
router.use(protect, adminOnly);

router.post("/upload", upload.single("dataset"), uploadDataset);
router.post("/train", trainModel);
router.get("/models", getModels);
router.get("/users", getUsers);
router.get("/predictions", getAllPredictions);

module.exports = router;
