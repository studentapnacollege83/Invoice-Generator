/* 
cd "C:\Users\ADMIN\Desktop\Invoice Generator"
npm.cmd run watch:css
//npx.cmd @tailwindcss/cli -i .\public\css\input.css -o .\public\css\style.css --watch
*/

require("dotenv").config();

const path = require("path");
const express = require("express");
const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);

const connectDB = require("./config/db");



const app = express();

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

// --------------------
// Basic Configuration
// --------------------
const authRouter = require("./routes/authRoutes");
const dashboardRouter = require("./routes/dashboardRoutes");
const clientRouter = require("./routes/clientRoutes");
const invoiceRouter = require("./routes/invoiceRoutes");
const businessProfileRouter = require("./routes/businessProfileRoutes");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// --------------------
// General Middleware
// --------------------

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

// --------------------
// MongoDB Session Store
// --------------------

const store = new MongoDBStore({
  uri: MONGODB_URI,
  collection: "sessions",
});

store.on("error", (error) => {
  console.error("Session store error:", error);
});

// --------------------
// Session
// --------------------

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

// --------------------
// Global View Locals
// --------------------

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;

  next();
});

// --------------------
// Routes
// --------------------

app.use("/", authRouter);
app.use("/", dashboardRouter);
app.use("/", clientRouter);
app.use("/", invoiceRouter);
app.use("/", businessProfileRouter);
// --------------------
// Home
// --------------------

app.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }

  return res.redirect("/login");
});

// --------------------
// 404 Handler
// --------------------

app.use((req, res) => {
  res.status(404).send("Page not found.");
});

// --------------------
// Error Handler
// --------------------

app.use((error, req, res, next) => {
  console.error("Application error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).send(
    "Something went wrong. Please try again later."
  );
});

// --------------------
// MongoDB + Server
// --------------------

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(
      `Invoice Generator running at http://localhost:${PORT}`
    );
  });
});