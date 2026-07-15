const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    inputData: { type: mongoose.Schema.Types.Mixed, required: true },
    prediction: { type: Number, required: true }, // 0 = no fire risk, 1 = fire risk
    label: { type: String, required: true },
    probability: { type: Number, required: true },
    riskLevel: { type: String },
    modelUsed: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prediction", predictionSchema);
