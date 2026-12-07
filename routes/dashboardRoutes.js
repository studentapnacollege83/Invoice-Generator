const express = require("express");

const requireAuth = require("../middleware/auth");
const {
  getDashboard,
} = require("../controllers/dashboardController");

const dashboardRouter = express.Router();

dashboardRouter.get("/dashboard", requireAuth, getDashboard);

module.exports = dashboardRouter;
