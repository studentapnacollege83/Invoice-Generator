
const mongoose = require("mongoose");

const invoiceItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0.01,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: true,
  }
);

const paymentSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    paymentDate: {
      type: Date,
      required: true,
    },

    paymentMethod: {
      type: String,
      required: true,
      enum: ["Cash", "Bank Transfer", "UPI", "Card", "Other"],
    },

    reference: {
      type: String,
      trim: true,
    },

    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    // Business owner details snapshot
    businessDetails: {
      businessName: {
        type: String,
        required: true,
      },

      email: String,
      phone: String,
      address: String,
      country: String,
      taxId: String,
    },

    // Client details snapshot
    clientDetails: {
      name: {
        type: String,
        required: true,
      },

      email: String,
      phone: String,
      billingAddress: String,
      country: String,
    },

    invoiceNumber: {
      type: String,
      required: true,
      trim: true,
    },

    issueDate: {
      type: Date,
      required: true,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    items: {
      type: [invoiceItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "An invoice must contain at least one item.",
      },
    },

    currency: {
      type: String,
      required: true,
      enum: ["INR", "USD", "EUR", "GBP"],
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      default: "percentage",
    },

    discountValue: {
      type: Number,
      default: 0,
      min: 0,
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    taxRate: {
      type: Number,
      default: 0,
      min: 0,
    },

    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
    
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },

    payments: {
      type: [paymentSchema],
      default: [],
    },

    notes: {
      type: String,
      trim: true,
    },

    paymentTerms: {
      type: String,
      trim: true,
    },

    
    status: {
      type: String,
      enum: [
        "Draft",
        "Sent",
        "Partially Paid",
        "Paid",
        "Overdue",
        "Cancelled",
      ],
      default: "Draft",
    },

  },
  {
    timestamps: true,
  }
);

invoiceSchema.index(
  { user: 1, invoiceNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);
