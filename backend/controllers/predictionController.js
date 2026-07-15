const Prediction = require("../models/Prediction");
const asyncHandler = require("../utils/asyncHandler");
const { runPythonScript } = require("../services/pythonService");

// Feature keys the RF model (python_scripts/preprocess.py::MAIN_DRIVER_COLS)
// expects. Kept here too so the backend can validate before ever touching
// Python.
const REQUIRED_FIELDS = [
  "Tem", "RH", "Pre", "WS", "NDVI", "Pop", "GDP",
  "DS", "DCS", "DNH", "DPR", "SF", "Elevation",
];

// @route POST /api/predict
const predict = asyncHandler(async (req, res) => {
  const inputData = req.body;

  const missing = REQUIRED_FIELDS.filter((f) => inputData[f] === undefined || inputData[f] === "");
  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Missing required input fields: ${missing.join(", ")}`,
    });
  }

  const numericInput = {};
  for (const key of REQUIRED_FIELDS) {
    const val = Number(inputData[key]);
    if (Number.isNaN(val)) {
      return res.status(400).json({ success: false, message: `Field "${key}" must be numeric` });
    }
    numericInput[key] = val;
  }

  let result;
  try {
    result = await runPythonScript("predict.py", [JSON.stringify(numericInput)]);
  } catch (err) {
    return res.status(422).json({ success: false, message: err.message });
  }

  const record = await Prediction.create({
    userId: req.user._id,
    inputData: numericInput,
    prediction: result.prediction,
    label: result.label,
    probability: result.probability,
    riskLevel: result.riskLevel,
    modelUsed: result.modelUsed,
  });

  res.status(201).json({ success: true, result: record });
});

// @route GET /api/predict/history
const getHistory = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const [records, total] = await Promise.all([
    Prediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Prediction.countDocuments({ userId: req.user._id }),
  ]);

  res.json({
    success: true,
    records,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

module.exports = { predict, getHistory };
