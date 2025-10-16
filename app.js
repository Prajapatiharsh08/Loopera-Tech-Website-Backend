require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const contactRoutes = require("./routes/contactRoutes");
const consultationRoutes = require("./routes/consultationRoutes"); // ✅ import

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.static("public"));

// Routes
app.use("/api", contactRoutes);
app.use("/api", consultationRoutes); // ✅ add new route

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
