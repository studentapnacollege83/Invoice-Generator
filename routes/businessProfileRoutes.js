
const express = require("express");
const requireAuth = require("../middleware/auth");

const {
  getBusinessProfile,
  postBusinessProfile,
} = require("../controllers/businessProfileController");

const businessProfileRouter= express.Router();

businessProfileRouter.get("/business-profile", requireAuth, getBusinessProfile);
businessProfileRouter.post("/business-profile", requireAuth, postBusinessProfile);

module.exports = businessProfileRouter;
