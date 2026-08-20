require("dotenv").config();
const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const FLW_SECRET_KEY = process.env.FLW_SECRET_KEY;
const FLW_SECRET_HASH = process.env.FLW_SECRET_HASH || "";
const PRODUCT_URL = process.env.PRODUCT_URL || "https://online.fliphtml5.com/isaiahhealthmemoir/bdbf/";
const PRODUCT_NAME = process.env.PRODUCT_NAME || "Isaiah Connect Digital Product";
const PRODUCT_PRICE_NGN = Number(process.env.PRODUCT_PRICE_NGN || 500);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/product", (_req, res) => {
  res.json({
    productName: PRODUCT_NAME,
    price: PRODUCT_PRICE_NGN,
    currency: "NGN",
    facebookWeb: "https://web.facebook.com/nkami.echi/",
    facebookMobile: "https://mobile.facebook.com/nkami.echi/",
    preview: PRODUCT_URL
  });
});

app.post("/api/checkout", async (req, res) => {
  try {
    if (!FLW_SECRET_KEY) return res.status(500).json({error:"Flutterwave secret key is not configured."});

    const {name, email, phone} = req.body || {};
    if (!name || !email) return res.status(400).json({error:"Name and email are required."});

    const tx_ref = `ISAIAH-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const base = process.env.PUBLIC_BASE_URL;
    if (!base) return res.status(500).json({error:"PUBLIC_BASE_URL is not configured."});

    const payload = {
      tx_ref,
      amount: PRODUCT_PRICE_NGN,
      currency: "NGN",
      redirect_url: `${base}/payment/callback`,
      customer: { name, email, phonenumber: phone || "" },
      customizations: {
        title: PRODUCT_NAME,
        description: "Secure digital product purchase"
      },
      meta: { product: PRODUCT_NAME }
    };

    const response = await fetch("https://api.flutterwave.com/v3/payments", {
      method:"POST",
      headers:{
        Authorization:`Bearer ${FLW_SECRET_KEY}`,
        "Content-Type":"application/json"
      },
      body:JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok || data.status !== "success") {
      console.error(data);
      return res.status(502).json({error:"Flutterwave could not create checkout."});
    }

    res.json({status:"success", tx_ref, checkout_url:data.data.link});
  } catch (err) {
    console.error(err);
    res.status(500).json({error:"Checkout service error."});
  }
});

app.get("/payment/callback", async (req, res) => {
  try {
    const {status, transaction_id, tx_ref} = req.query;
    if (status !== "successful" || !transaction_id || !tx_ref) {
      return res.redirect("/payment-failed.html");
    }

    const response = await fetch(
      `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transaction_id)}/verify`,
      {headers:{Authorization:`Bearer ${FLW_SECRET_KEY}`}}
    );
    const result = await response.json();
    const payment = result.data;

    const valid =
      result.status === "success" &&
      payment &&
      payment.status === "successful" &&
      payment.tx_ref === tx_ref &&
      payment.currency === "NGN" &&
      Number(payment.amount) >= PRODUCT_PRICE_NGN;

    if (!valid) {
      console.error("Invalid payment:", result);
      return res.redirect("/payment-failed.html");
    }

    // For production-grade paid-only access, replace this public redirect
    // with a one-time tokenized delivery page.
    return res.redirect("/payment-success.html");
  } catch (err) {
    console.error(err);
    res.redirect("/payment-failed.html");
  }
});

app.post("/api/webhook/flutterwave", (req, res) => {
  const signature = req.headers["verif-hash"];
  if (FLW_SECRET_HASH && signature !== FLW_SECRET_HASH) {
    return res.status(401).send("Invalid signature");
  }
  console.log("Flutterwave webhook:", req.body);
  res.status(200).send("OK");
});

app.listen(PORT, () => console.log(`Isaiah Connect app running on port ${PORT}`));
