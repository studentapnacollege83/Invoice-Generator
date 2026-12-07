
const express = require("express");
const requireAuth = require("../middleware/auth");

const {
  getNewInvoice,
  postInvoice,
  getInvoiceDetails,
  postInvoicePayment,
  getAllInvoices,
} = require("../controllers/invoiceController");

const invoiceRouter = express.Router();

invoiceRouter.get("/invoices/new", requireAuth, getNewInvoice);
invoiceRouter.get("/invoices", requireAuth, getAllInvoices);

invoiceRouter.post("/invoices", requireAuth, postInvoice);

invoiceRouter.post(
  "/invoices/:id/payments",
  requireAuth,
  postInvoicePayment
);

invoiceRouter.get("/invoices/:id", requireAuth, getInvoiceDetails);

module.exports = invoiceRouter;
