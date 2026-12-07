
const mongoose = require("mongoose");
const Client = require("../models/Client");

// GET /clients
const getClients = async (req, res) => {
  try {
    const clients = await Client.find({
      user: req.session.user.id,
    }).sort({ createdAt: -1 });

    res.render("clients", {
      clients,
    });
  } catch (error) {
    console.error("Get clients error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /clients
const postClient = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      billingAddress,
      country,
      currency,
    } = req.body;

    const allowedCurrencies = ["INR", "USD", "EUR", "GBP"];

    if (!name || !name.trim()) {
      return res.status(400).send("Client name is required.");
    }

    const selectedCurrency = allowedCurrencies.includes(currency)
      ? currency
      : "INR";

    await Client.create({
      user: req.session.user.id,
      name: name.trim(),
      email: email ? email.trim() : undefined,
      phone: phone ? phone.trim() : undefined,
      billingAddress: billingAddress
        ? billingAddress.trim()
        : undefined,
      country: country ? country.trim() : undefined,
      currency: selectedCurrency,
    });

    res.redirect("/clients");
  } catch (error) {
    console.error("Create client error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// GET /clients/:id
const getClientDetails = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Client not found.");
    }

    const client = await Client.findOne({
      _id: req.params.id,
      user: req.session.user.id,
    });

    if (!client) {
      return res.status(404).send("Client not found.");
    }

    res.render("client-detail", {
      client,
    });
  } catch (error) {
    console.error("Get client details error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// GET /clients/:id/edit
const getEditClient = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Client not found.");
    }

    const client = await Client.findOne({
      _id: req.params.id,
      user: req.session.user.id,
    });

    if (!client) {
      return res.status(404).send("Client not found.");
    }

    res.render("edit-client", {
      client,
    });
  } catch (error) {
    console.error("Get edit client error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /clients/:id/edit
const postEditClient = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Client not found.");
    }

    const {
      name,
      email,
      phone,
      billingAddress,
      country,
      currency,
    } = req.body;

    const allowedCurrencies = ["INR", "USD", "EUR", "GBP"];

    if (!name || !name.trim()) {
      return res.status(400).send("Client name is required.");
    }

    const client = await Client.findOne({
      _id: req.params.id,
      user: req.session.user.id,
    });

    if (!client) {
      return res.status(404).send("Client not found.");
    }

    client.name = name.trim();
    client.email = email ? email.trim() : "";
    client.phone = phone ? phone.trim() : "";
    client.billingAddress = billingAddress
      ? billingAddress.trim()
      : "";
    client.country = country ? country.trim() : "";
    client.currency = allowedCurrencies.includes(currency)
      ? currency
      : "INR";

    await client.save();

    res.redirect(`/clients/${client._id}`);
  } catch (error) {
    console.error("Update client error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /clients/:id/delete
const postDeleteClient = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Client not found.");
    }

    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      user: req.session.user.id,
    });

    if (!client) {
      return res.status(404).send("Client not found.");
    }

    res.redirect("/clients");
  } catch (error) {
    console.error("Delete client error:", error);
    res.status(500).send("Something went wrong.");
  }
};

module.exports = {
  getClients,
  postClient,
  getClientDetails,
  getEditClient,
  postEditClient,
  postDeleteClient,
};
