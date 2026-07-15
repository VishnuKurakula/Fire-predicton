const mongoose = require("mongoose");

const modelInfoSchema = new mongoose.Schema(
  {
    modelName: { type: String, required: true }, // e.g. "Random Forest"
    accuracy: { type: Number, required: true },
    auc: { type: Number },
    precision: { type: Number },
    recall: { type: Number },
    allResults: { type: mongoose.Schema.Types.Mixed }, // metrics for all 4 candidate models
    trainedDate: { type: Date, required: true },
    datasetName: { type: String, required: true },
    rowsUsed: { type: Number },
    trainedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ModelInfo", modelInfoSchema);
