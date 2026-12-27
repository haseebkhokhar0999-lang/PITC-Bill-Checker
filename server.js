const path = require("path");
const fs = require("fs");

// Load environment variables from .env file if available
const envPath = path.join(__dirname, ".env");
try {
  require("dotenv").config({ path: envPath });
} catch (_) {
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(envPath);
    } catch (_) {}
  }
}

const express = require("express");
const {
  getPITCBill,
  formatOriginalBillHtml,
  validateReferenceNumber,
  getSupportedCompanies,
  COMPANIES,
} = require("./pitc-bill");
const { getHESCOBill } = require("./hesco-bill");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, "public")));

// Enable CORS for all routes
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});

/**
 * API Info endpoint
 */
app.get("/api", (req, res) => {
  res.json({
    status: "online",
    service: "PITC Bill Checker API",
    version: "2.0.0",
    description: "Check electricity bills from all major Pakistani DISCOs",
    supportedCompanies: getSupportedCompanies(),
    endpoints: {
      checkBill:
        "/api/check-bill?refNo={reference-number}&company={company-code}",
      checkBillLegacy: "/api/check-bill?refNo={reference-number} (HESCO only)",
      companies: "/api/companies",
      health: "/health",
    },
  });
});

/**
 * Health check endpoint
 */
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Get list of supported companies
 *
 * GET /api/companies
 */
app.get("/api/companies", (req, res) => {
  res.json({
    success: true,
    companies: getSupportedCompanies(),
  });
});

/**
 * Main endpoint to fetch electricity bill
 *
 * GET /api/check-bill?refNo=06113530462901&company=lesco
 *
 * @query {string} refNo - 10-14 digit reference number
 * @query {string} company - Company code (hesco, lesco, fesco, etc.) - defaults to hesco for backward compatibility
 * @returns {Object} Bill data or error
 */
app.get("/api/check-bill", async (req, res) => {
  const { refNo, company = "lesco", ruCode, includeHtml } = req.query;
  const companyCode = String(company || "lesco").toLowerCase().trim();

  // Validate reference number
  const validation = validateReferenceNumber(refNo);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: validation.error,
    });
  }

  const effectiveRuCode = ruCode || validation.ruCode || "U";

  try {
    // 1. Fetch bill from target company
    let result = await getPITCBill(validation.refNo, companyCode, effectiveRuCode);

    if (result.success) {
      if (includeHtml !== "true" && result.data && result.data.rawHtml) {
        const { rawHtml, ...cleanData } = result.data;
        return res.json({
          ...result,
          data: cleanData,
        });
      }
      return res.json(result);
    } else {
      return res.status(404).json(result);
    }
  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

/**
 * POST endpoint (alternative to GET)
 *
 * POST /api/check-bill
 * Body: { "refNo": "06113530462901", "company": "lesco" }
 */
app.post("/api/check-bill", async (req, res) => {
  const { refNo, company = "lesco", includeHtml } = req.body;
  const companyCode = String(company || "lesco").toLowerCase().trim();

  // Validate reference number
  const validation = validateReferenceNumber(refNo);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: validation.error,
    });
  }

  try {
    // Fetch bill from PITC portal
    const result = await getPITCBill(validation.refNo, companyCode);

    if (result.success) {
      if (includeHtml !== "true" && result.data && result.data.rawHtml) {
        const { rawHtml, ...cleanData } = result.data;
        return res.json({
          ...result,
          data: cleanData,
        });
      }
      return res.json(result);
    } else {
      return res.status(404).json(result);
    }
  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

/**
 * Original Bill HTML View & Print endpoint
 * Renders the 100% authentic PITC bill layout with company logos, barcodes, and print stylesheet
 *
 * GET /api/original-bill?refNo=06113530462901&company=lesco&autoPrint=true
 */
app.get("/api/original-bill", async (req, res) => {
  const { refNo, company = "lesco", ruCode, autoPrint, forcePaid } = req.query;
  const companyCode = String(company || "lesco").toLowerCase().trim();

  // Validate reference number
  const validation = validateReferenceNumber(refNo);
  if (!validation.valid) {
    return res.status(400).send(`
      <!DOCTYPE html>
      <html>
        <head><title>Invalid Reference Number</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h2>Invalid Reference Number</h2>
          <p>${validation.error}</p>
          <a href="/">Return to Home</a>
        </body>
      </html>
    `);
  }

  const effectiveRuCode = ruCode || validation.ruCode || "U";

  try {
    let result = await getPITCBill(validation.refNo, companyCode, effectiveRuCode);

    if (!result.success || !result.data || !result.data.rawHtml) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
          <head><title>Bill Not Found</title></head>
          <body style="font-family: sans-serif; text-align: center; padding: 50px;">
            <h2>Bill Not Found</h2>
            <p>${result.error || "Could not fetch bill from distribution company portal."}</p>
            <a href="/">Return to Home</a>
          </body>
        </html>
      `);
    }

    const isPaid = forcePaid === "true" || Boolean(result.data.paymentStatus?.isPaid);
    const shouldAutoPrint = autoPrint === "true";

    const formattedHtml = formatOriginalBillHtml(
      result.data.rawHtml,
      result.companyName || companyCode.toUpperCase(),
      validation.refNo,
      isPaid,
      shouldAutoPrint
    );

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(formattedHtml);
  } catch (err) {
    console.error("Error generating original bill:", err);
    return res.status(500).send(`
      <!DOCTYPE html>
      <html>
        <head><title>Server Error</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h2>Server Error</h2>
          <p>${err.message}</p>
          <a href="/">Return to Home</a>
        </body>
      </html>
    `);
  }
});

// Static Information Pages
app.get("/terms", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "terms.html"));
});

app.get("/privacy", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "privacy.html"));
});

app.get("/faq", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "faq.html"));
});

app.get("/about", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "about.html"));
});

app.get("/contact", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "contact.html"));
});

app.get("/wapda-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "wapda-bill.html"));
});

app.get("/duplicate-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "duplicate-bill.html"));
});

app.get("/bill-glossary", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "bill-glossary.html"));
});

app.get("/sngpl-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "sngpl-bill.html"));
});

app.get("/ssgc-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "ssgc-bill.html"));
});

app.get("/k-electric-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "k-electric-bill.html"));
});

app.get("/ptcl-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "ptcl-bill.html"));
});

app.get("/jazz-postpaid-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "jazz-postpaid-bill.html"));
});

app.get("/zong-postpaid-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "zong-postpaid-bill.html"));
});

app.get("/ufone-postpaid-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "ufone-postpaid-bill.html"));
});

app.get("/telenor-postpaid-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "telenor-postpaid-bill.html"));
});

app.get("/wasa-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "wasa-bill.html"));
});

app.get("/new-connection", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "new-connection.html"));
});

app.get("/bill-not-found", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "bill-not-found.html"));
});

app.get("/wrong-meter-reading", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "wrong-meter-reading.html"));
});

app.get("/ac-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "ac-electricity-consumption.html"));
});

app.get("/refrigerator-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "refrigerator-electricity-consumption.html"));
});

app.get("/fan-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "fan-electricity-consumption.html"));
});

app.get("/tv-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tv-electricity-consumption.html"));
});

app.get("/washing-machine-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "washing-machine-electricity-consumption.html"));
});

app.get("/iron-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "iron-electricity-consumption.html"));
});

app.get("/water-pump-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "water-pump-electricity-consumption.html"));
});

app.get("/microwave-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "microwave-electricity-consumption.html"));
});

app.get("/led-bulb-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "led-bulb-electricity-consumption.html"));
});

app.get("/ups-electricity-consumption", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "ups-electricity-consumption.html"));
});

app.get("/how-to-find-your-reference-number", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-find-your-reference-number.html"));
});

app.get("/how-to-read-your-electricity-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-read-your-electricity-bill.html"));
});

app.get("/load-shedding-schedule", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "load-shedding-schedule.html"));
});

app.get("/how-to-file-electricity-complaint", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-file-electricity-complaint.html"));
});

app.get("/how-to-change-your-electricity-meter", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-change-your-electricity-meter.html"));
});

app.get("/how-to-change-name-on-electricity-bill", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-change-name-on-electricity-bill.html"));
});

app.get("/how-to-pay-electricity-bill-jazzcash", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-pay-electricity-bill-jazzcash.html"));
});

app.get("/how-to-pay-electricity-bill-easypaisa", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-pay-electricity-bill-easypaisa.html"));
});

app.get("/how-to-pay-electricity-bill-bank-app", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "how-to-pay-electricity-bill-bank-app.html"));
});

app.get("/tools/appliance-consumption-calculator", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "appliance-consumption-calculator.html"));
});

app.get("/tools/monthly-usage-estimator", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "monthly-usage-estimator.html"));
});

app.get("/tools/unit-converter", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "unit-converter.html"));
});

app.get("/tools/load-calculator", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "load-calculator.html"));
});

app.get("/tools/solar-savings-calculator", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "solar-savings-calculator.html"));
});

app.get("/tools/gas-bill-calculator", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "gas-bill-calculator.html"));
});

app.get("/tools/energy-efficiency-audit", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "tools", "energy-efficiency-audit.html"));
});

// Dedicated Monthly Bill Check Pages
const monthlyPages = [
  "january-bill-check",
  "february-bill-check",
  "march-bill-check",
  "april-bill-check",
  "may-bill-check",
  "june-bill-check",
  "july-bill-check",
  "august-bill-check",
  "september-bill-check",
  "october-bill-check",
  "november-bill-check",
  "december-bill-check",
];

monthlyPages.forEach((page) => {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, "public", `${page}.html`));
  });
});

// Dedicated DISCO Pages
const discoPages = [
  "mepco-bill",
  "lesco-bill",
  "fesco-bill",
  "iesco-bill",
  "gepco-bill",
  "pesco-bill",
  "hesco-bill",
  "sepco-bill",
  "qesco-bill",
  "hazeco-bill",
];

discoPages.forEach((page) => {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, "public", `${page}.html`));
  });
});

// Urdu DISCO Pages
app.get("/ur", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "ur", "index.html"));
});

discoPages.forEach((page) => {
  app.get(`/ur/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "ur", `${page}.html`));
  });
});

// Blog Section Pages
const blogPosts = [
  "december-2026-fca-83-paisa",
  "november-2026-fca-rs-2-37",
  "mepco-raast-payment",
  "how-to-reduce-electricity-bill",
  "solar-net-metering-pakistan",
  "protected-vs-unprotected-tariff",
  "how-to-apply-new-electricity-connection",
  "what-is-fpa-electricity-bill",
  "check-bill-without-reference-number",
  "electricity-meter-stops-working",
  "qesco-new-connection",
  "fesco-helpline-complaints",
  "sngpl-bill-payment-methods",
  "sngpl-helpline-complaints",
  "sngpl-new-connection",
  "suthra-punjab-duplicate-bill",
];

app.get("/blog", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "blog", "index.html"));
});

blogPosts.forEach((post) => {
  app.get(`/blog/${post}`, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "blog", `${post}.html`));
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    availableEndpoints: [
      "GET /api/check-bill?refNo={reference-number}&company={company-code}",
      "POST /api/check-bill with body: { refNo: '...', company: '...' }",
      "GET /api/companies - Get list of supported companies",
    ],
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 PITC Bill Checker API server running on port ${PORT}`);
  console.log(`📍 API endpoint: http://localhost:${PORT}/api/check-bill`);
  console.log(`🏢 Supported companies: http://localhost:${PORT}/api/companies`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
