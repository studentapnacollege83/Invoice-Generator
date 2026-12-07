
const Invoice = require("../models/Invoice");
const Client = require("../models/Client");

const getDashboard = async (req, res) => {
  try {
    const userId = req.session.user.id;

    // Total invoices
    const totalInvoices = await Invoice.countDocuments({
      user: userId,
    });

    // Total clients
    const totalClients = await Client.countDocuments({
      user: userId,
    });

    // INR revenue and outstanding balance
    // Do not combine different currencies without conversion.
    const inrInvoices = await Invoice.find({
      user: userId,
      currency: "INR",
      status: { $ne: "Cancelled" },
    })
      .select("total amountPaid")
      .lean();

    const totalRevenue = inrInvoices.reduce(
      (sum, invoice) => sum + Number(invoice.amountPaid || 0),
      0
    );

    const outstandingAmount = inrInvoices.reduce(
      (sum, invoice) =>
        sum + Math.max(
          Number(invoice.total || 0) - Number(invoice.amountPaid || 0),
          0
        ),
      0
    );

    // Latest 5 invoices
    const recentInvoices = await Invoice.find({
      user: userId,
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select(
        "invoiceNumber clientDetails issueDate dueDate total amountPaid currency status createdAt"
      )
      .lean();

    const dashboardData = {
      totalRevenue,
      outstandingAmount,
      totalInvoices,
      totalClients,
      recentInvoices,
    };

    res.render("dashboard", {
      user: req.session.user,
      dashboardData,
    });
  } catch (error) {
    console.error("Dashboard loading error:", error);
    res.status(500).send("Unable to load dashboard.");
  }
};

module.exports = {
  getDashboard,
};
