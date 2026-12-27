# Neqshe bottle customiser

## Run it on your phone
1. Install Node.js (LTS) on your computer and the Expo Go app on your phone.
2. In this folder: `npm install`, then `npx expo start`.
3. Scan the QR code (iPhone: Camera app; Android: inside Expo Go). Use the same Wi-Fi.

If Expo Go says the project's SDK is not supported, make a development build instead:
https://docs.expo.dev/develop/development-builds/introduction/

## Change things
- Designs and where each name sits: `src/designs.ts`, pictures in `assets/designs`
- Tumbler photo: `assets/tumbler.png` (a new photo needs new measurements in `src/drawBottle.ts`)
- Screen and fonts: `App.tsx`

## Checkout
Checkout uses Stripe's hosted Checkout page. The app sends the selected design to
the Next.js API in `server/`; the Stripe secret key stays on that server. Before
opening Checkout, the app asks the customer to confirm the tumbler name and
saves the confirmed name to the Stripe Checkout session and payment intent metadata.
After the server verifies payment, the app shows an animated order confirmation.

1. In `server/`, run `npm install`, copy `.env.example` to `.env.local`, and set
   `STRIPE_SECRET_KEY` to a Stripe test key. Set `SITE_URL` to your computer's
   LAN address on port 3000 (for example, `http://192.168.1.155:3000`) while
   testing on a phone.
2. Start the API with `npm run dev` from `server/`.
3. In the app root, copy `.env.example` to `.env.local` and set
   `EXPO_PUBLIC_CHECKOUT_API_URL` to
   `http://YOUR_COMPUTER_LAN_IP:3000/api/checkout`. Restart Expo after changing it.
4. Run `npx expo start` and test with a Stripe test card:
   `4242 4242 4242 4242`, any future expiry date, and any CVC.

The current server price is £18.00 per tumbler. Change the server-side
`unit_amount` before accepting live payments. Use an HTTPS `SITE_URL` and API
URL on your production domain before launch. Never put a Stripe secret key in
the Expo app.
