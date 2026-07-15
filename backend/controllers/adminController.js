const path = require("path");
const fs = require("fs");
const User = require("../models/User");
const Prediction = require("../models/Prediction");
const ModelInfo = require("../models/ModelInfo");
const asyncHandler = require("../utils/asyncHandler");
const { runPythonScript } = require("../services/pythonService");

const PYTHON_SCRIPTS_DIR = path.join(__dirname, "..", "..", "python_scripts");

// @route POST /api/admin/upload
// Copies the uploaded dataset into python_scripts/ so ML code stays
// self-contained there, per the PRD's "no Python file outside
// python_scripts" rule (the dataset file lives alongside the scripts that
// consume it).
const uploadDataset = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No dataset file uploaded" });
  }

  const destPath = path.join(PYTHON_SCRIPTS_DIR, "dataset.xlsx".replace(/\.xlsx$/,
    path.extname(req.file.originalname)));

  fs.copyFileSync(req.file.path, destPath);

  res.json({
    success: true,
    message: "Dataset uploaded successfully",
    datasetPath: destPath,
    originalName: req.file.originalname,
  });
});

// @route POST /api/admin/train
const trainModel = asyncHandler(async (req, res) => {
  const candidates = fs.readdirSync(PYTHON_SCRIPTS_DIR)
    .filter((f) => /^dataset\.(xlsx|xls|csv)$/i.test(f));

  if (candidates.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No dataset found. Please upload a dataset before training.",
    });
  }

  const datasetPath = path.join(PYTHON_SCRIPTS_DIR, candidates[0]);

  let result;
  try {
    result = await runPythonScript("train_model.py", [datasetPath]);
  } catch (err) {
    return res.status(422).json({ success: false, message: err.message });
  }

  const modelInfo = await ModelInfo.create({
    modelName: result.bestModel,
    accuracy: result.metrics[result.bestModel].accuracy,
    auc: result.metrics[result.bestModel].auc,
    precision: result.metrics[result.bestModel].precision,
    recall: result.metrics[result.bestModel].recall,
    allResults: result.metrics,
    trainedDate: result.trainedDate,
    datasetName: result.datasetName,
    rowsUsed: result.rowsUsed,
    trainedBy: req.user._id,
  });

  res.json({ success: true, message: "Model trained successfully", modelInfo });
});

// @route GET /api/admin/models
const getModels = asyncHandler(async (req, res) => {
  const models = await ModelInfo.find().sort({ createdAt: -1 });
  res.json({ success: true, models });
});

// @route GET /api/admin/users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json({ success: true, users });
});

// @route GET /api/admin/predictions
const getAllPredictions = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  const [records, total] = await Promise.all([
    Prediction.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Prediction.countDocuments(),
  ]);

  res.json({
    success: true,
    records,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

module.exports = { uploadDataset, trainModel, getModels, getUsers, getAllPredictions };
