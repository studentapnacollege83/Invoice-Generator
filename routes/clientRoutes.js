
const express = require("express");

const requireAuth = require("../middleware/auth");

const {
  getClients,
  postClient,
  getClientDetails,
  getEditClient,
  postEditClient,
  postDeleteClient,
} = require("../controllers/clientController");

const clientRouter = express.Router();

clientRouter.get("/clients", requireAuth, getClients);
clientRouter.post("/clients", requireAuth, postClient);

clientRouter.get("/clients/:id/edit", requireAuth, getEditClient);
clientRouter.post("/clients/:id/edit", requireAuth, postEditClient);

clientRouter.post("/clients/:id/delete", requireAuth, postDeleteClient);

clientRouter.get("/clients/:id", requireAuth, getClientDetails);

module.exports = clientRouter;
