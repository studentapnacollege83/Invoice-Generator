
const BusinessProfile = require("../models/BusinessProfile");

// GET /business-profile
const getBusinessProfile = async (req, res) => {
  try {
    const profile = await BusinessProfile.findOne({
      user: req.session.user.id,
    });

    res.render("business-profile", {
      profile,
      error: null,
      success: null,
    });
  } catch (error) {
    console.error("Get business profile error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /business-profile
const postBusinessProfile = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const {
      businessName,
      email,
      phone,
      address,
      country,
      taxId,
    } = req.body;

    if (!businessName || !businessName.trim()) {
      return res.status(400).send("Business name is required.");
    }

    await BusinessProfile.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          businessName: businessName.trim(),
          email: email?.trim() || "",
          phone: phone?.trim() || "",
          address: address?.trim() || "",
          country: country?.trim() || "",
          taxId: taxId?.trim() || "",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.redirect("/business-profile");
  } catch (error) {
    console.error("Save business profile error:", error);
    res.status(500).send("Unable to save business profile.");
  }
};

module.exports = {
  getBusinessProfile,
  postBusinessProfile,
};
