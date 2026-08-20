# Isaiah Connect BUY NOW App

This is a complete starter landing page + Node.js backend.

Customer journey:

Landing page -> BUY NOW -> server creates Flutterwave checkout -> customer pays -> Flutterwave redirects to callback -> server verifies transaction -> success page -> product access.

## Install

npm install
npm start

## Configure

Copy `.env.example` to `.env` and set:

- `PUBLIC_BASE_URL` to your deployed HTTPS domain.
- `FLW_SECRET_KEY` to your private Flutterwave secret key.
- `FLW_SECRET_HASH` to the webhook secret/hash configured in Flutterwave.
- `PRODUCT_PRICE_NGN` to the exact selling price.

Do not expose the secret key in HTML, JavaScript, GitHub, or a public repository.

## Deploy

This requires a Node.js host. The frontend and API can be served from the same domain.

## Flutterwave setup

Use the callback URL:

https://YOUR-DOMAIN.com/payment/callback

Use the webhook URL:

https://YOUR-DOMAIN.com/api/webhook/flutterwave

The payment amount should match `PRODUCT_PRICE_NGN`.

## Important product-access note

The current FlipHTML5 URL is public. The success page links to it after verified payment, but anyone who possesses the direct URL may potentially access it.

For true paid-only delivery, use a protected/tokenized delivery mechanism or an appropriate FlipHTML5 access-control/paid-publication feature. Do not assume a redirect alone protects the publication.
