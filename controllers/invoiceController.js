
const mongoose = require("mongoose");

const Client = require("../models/Client");
const Invoice = require("../models/Invoice");
const BusinessProfile = require("../models/BusinessProfile");

const calculateInvoice = require("../services/invoiceCalculator");

// GET /invoices/new
const getNewInvoice = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const businessProfile = await BusinessProfile.findOne({
      user: userId,
    });

    if (!businessProfile) {
      return res.redirect("/business-profile");
    }

    const clients = await Client.find({
      user: userId,
    }).sort({ name: 1 });

    if (clients.length === 0) {
      return res.redirect("/clients");
    }

    const invoiceCount = await Invoice.countDocuments({
      user: userId,
    });

    const invoiceNumber = `INV-${String(invoiceCount + 1).padStart(4, "0")}`;

    res.render("invoice-form", {
      clients,
      invoiceNumber,
    });
  } catch (error) {
    console.error("Get new invoice error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /invoices
const postInvoice = async (req, res) => {
  try {
    const {
      client,
      invoiceNumber,
      issueDate,
      dueDate,
      items,
      currency,
      discountType,
      discountValue,
      taxRate,
      notes,
      paymentTerms,
    } = req.body;

    const userId = req.session.user.id;

    if (
      !client ||
      !invoiceNumber ||
      !issueDate ||
      !dueDate ||
      !currency
    ) {
      return res.status(400).send("Please complete all required fields.");
    }

    if (!mongoose.isValidObjectId(client)) {
      return res.status(400).send("Invalid client selected.");
    }

    const parsedIssueDate = new Date(issueDate);
    const parsedDueDate = new Date(dueDate);

    if (
      Number.isNaN(parsedIssueDate.getTime()) ||
      Number.isNaN(parsedDueDate.getTime())
    ) {
      return res.status(400).send("Invalid invoice dates.");
    }

    if (parsedDueDate < parsedIssueDate) {
      return res.status(400).send("Due date cannot be before issue date.");
    }

    const allowedCurrencies = ["INR", "USD", "EUR", "GBP"];

    if (!allowedCurrencies.includes(currency)) {
      return res.status(400).send("Invalid currency selected.");
    }

    // Fetch logged-in user's business profile
    const businessProfile = await BusinessProfile.findOne({
      user: userId,
    });

    if (!businessProfile) {
      return res.redirect("/business-profile");
    }

    // Verify client belongs to logged-in user
    const selectedClient = await Client.findOne({
      _id: client,
      user: userId,
    });

    if (!selectedClient) {
      return res.status(404).send("Selected client not found.");
    }

    const cleanInvoiceNumber = String(invoiceNumber).trim();

    if (!cleanInvoiceNumber || cleanInvoiceNumber.length > 50) {
      return res.status(400).send("Invalid invoice number.");
    }

    const existingInvoice = await Invoice.findOne({
      user: userId,
      invoiceNumber: cleanInvoiceNumber,
    });

    if (existingInvoice) {
      return res.status(400).send("Invoice number already exists.");
    }

    const calculated = calculateInvoice({
      items,
      discountType: discountType || "percentage",
      discountValue: discountValue ?? 0,
      taxRate: taxRate ?? 0,
    });

    const newInvoice = await Invoice.create({
      user: userId,

      businessDetails: {
        businessName: businessProfile.businessName,
        email: businessProfile.email,
        phone: businessProfile.phone,
        address: businessProfile.address,
        country: businessProfile.country,
        taxId: businessProfile.taxId,
      },

      client: selectedClient._id,

      clientDetails: {
        name: selectedClient.name,
        email: selectedClient.email,
        phone: selectedClient.phone,
        billingAddress: selectedClient.billingAddress,
        country: selectedClient.country,
      },

      invoiceNumber: cleanInvoiceNumber,

      issueDate: parsedIssueDate,
      dueDate: parsedDueDate,

      items: calculated.items,

      currency,

      subtotal: calculated.subtotal,

      discountType: calculated.discountType,
      discountValue: calculated.discountValue,
      discountAmount: calculated.discountAmount,

      taxRate: calculated.taxRate,
      taxAmount: calculated.taxAmount,

      total: calculated.total,

      notes: notes ? notes.trim() : "",
      paymentTerms: paymentTerms ? paymentTerms.trim() : "",

      status: "Draft",
    });

    res.redirect(`/invoices/${newInvoice._id}`);
  } catch (error) {
    console.error("Create invoice error:", error);

    if (error.code === 11000) {
      return res.status(400).send("Invoice number already exists.");
    }

    if (
      error.name === "ValidationError" ||
      error.message.includes("invoice item") ||
      error.message.includes("discount") ||
      error.message.includes("Tax rate") ||
      error.message.includes("quantity") ||
      error.message.includes("price") ||
      error.message.includes("description")
    ) {
      return res.status(400).send(error.message);
    }

    res.status(500).send("Something went wrong while creating the invoice.");
  }
};
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /invoices
const getAllInvoices = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const search = (req.query.search || "").trim();
    const status = (req.query.status || "").trim();

    const allowedStatuses = [
      "Draft",
      "Sent",
      "Partially Paid",
      "Paid",
      "Overdue",
      "Cancelled",
    ];

    const filter = { user: userId };

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { invoiceNumber: searchRegex },
        { "clientDetails.name": searchRegex },
      ];
    }

    if (allowedStatuses.includes(status)) {
      filter.status = status;
    }

    const invoices = await Invoice.find(filter)
      .sort({ issueDate: -1, createdAt: -1 })
      .lean();

    res.render("invoices", {
      invoices,
      search,
      status: allowedStatuses.includes(status) ? status : "",
    });
  } catch (error) {
    console.error("Get all invoices error:", error);
    res.status(500).send("Unable to load invoices.");
  }
};


// GET /invoices/:id
const getInvoiceDetails = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Invoice not found.");
    }

    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.session.user.id,
    }).populate("client", "name email phone");

    if (!invoice) {
      return res.status(404).send("Invoice not found.");
    }

    res.render("invoice-detail", {
      invoice,
    });
  } catch (error) {
    console.error("Get invoice details error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /invoices/:id/payments
const postInvoicePayment = async (req, res) => {
  try {
    const { amount, paymentDate, paymentMethod, reference, notes } = req.body;
    const userId = req.session.user.id;
    const invoiceId = req.params.id;

    if (!mongoose.isValidObjectId(invoiceId)) {
      return res.status(404).send("Invoice not found.");
    }

    const paymentAmount = Number(amount);
    const parsedPaymentDate = new Date(paymentDate);

    const allowedMethods = [
      "Cash",
      "Bank Transfer",
      "UPI",
      "Card",
      "Other",
    ];

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      !paymentDate ||
      Number.isNaN(parsedPaymentDate.getTime()) ||
      !allowedMethods.includes(paymentMethod)
    ) {
      return res.status(400).send("Invalid payment details.");
    }

    const invoice = await Invoice.findOne({
      _id: invoiceId,
      user: userId,
    });

    if (!invoice) {
      return res.status(404).send("Invoice not found.");
    }

    if (["Paid", "Cancelled"].includes(invoice.status)) {
      return res.status(400).send("This invoice cannot accept payments.");
    }

    const remainingAmount = Math.round(
      (invoice.total - invoice.amountPaid + Number.EPSILON) * 100
    ) / 100;

    const cleanAmount = Math.round(
      (paymentAmount + Number.EPSILON) * 100
    ) / 100;

    if (cleanAmount > remainingAmount) {
      return res.status(400).send(
        `Payment cannot exceed the remaining amount of ${remainingAmount}.`
      );
    }

    invoice.payments.push({
      amount: cleanAmount,
      paymentDate: parsedPaymentDate,
      paymentMethod,
      reference: reference?.trim() || "",
      notes: notes?.trim() || "",
    });

    invoice.amountPaid = Math.round(
      (invoice.amountPaid + cleanAmount + Number.EPSILON) * 100
    ) / 100;

    invoice.status =
      invoice.amountPaid >= invoice.total ? "Paid" : "Partially Paid";

    await invoice.save();

    res.redirect(`/invoices/${invoice._id}`);
  } catch (error) {
    console.error("Record payment error:", error);
    res.status(500).send("Unable to record payment.");
  }
};
module.exports = {
  getNewInvoice,
  postInvoice,
  getInvoiceDetails,
  postInvoicePayment,
  getAllInvoices,
};