# Ko-fi Webhook Local Testing

Base URL: `http://localhost:9500`
Verification Token: `YOUR_KOFI_VERIFICATION_TOKEN` (use the `KOFI_VERIFICATION_TOKEN` value from your local `.env`; never commit a real token)

---

## 1. New Subscription Payment (Legendary tier)

```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":true,"is_first_subscription_payment":true,"email":"supporter@example.com","tier_name":"Legendary","amount":"5.00","kofi_transaction_id":"sub_001","from_name":"John Doe","message":"Love the game!"}'
```

Expected: `{"status":"stored_for_linking"}` (if no user has linked that email yet) or `{"status":"ok"}` (if a user has linked `supporter@example.com`).

---

## 2. New Subscription Payment (Enchanted tier)

```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":true,"is_first_subscription_payment":true,"email":"supporter@example.com","tier_name":"Enchanted","amount":"10.00","kofi_transaction_id":"sub_002","from_name":"Jane Doe","message":""}'
```

---

## 3. Subscription Renewal (recurring monthly payment)

```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":true,"is_first_subscription_payment":false,"email":"supporter@example.com","tier_name":"Legendary","amount":"5.00","kofi_transaction_id":"sub_003","from_name":"John Doe","message":""}'
```

Expected: Updates `lastPaymentAt`, resets `isActive: true`, clears `expiresAt`.

---

## 4. Subscription Cancellation

```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":false,"is_first_subscription_payment":false,"email":"supporter@example.com","tier_name":"Legendary","amount":"0","kofi_transaction_id":"sub_004","from_name":"John Doe","message":""}'
```

Expected: `{"status":"cancellation_processed"}`. Sets `isActive: false` and `expiresAt` to 30 days after last payment. Role stays until expiry.

---

## 5. One-time Donation (amount-based role mapping)

Small donation (< $3 = Common):
```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Donation","is_subscription_payment":false,"is_first_subscription_payment":false,"email":"donor@example.com","tier_name":null,"amount":"2.00","kofi_transaction_id":"don_001","from_name":"Small Donor","message":"Thanks!"}'
```

Medium donation ($3-9 = Legendary):
```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Donation","is_subscription_payment":false,"is_first_subscription_payment":false,"email":"donor@example.com","tier_name":null,"amount":"5.00","kofi_transaction_id":"don_002","from_name":"Medium Donor","message":"Keep it up!"}'
```

Large donation ($10+ = Enchanted):
```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Donation","is_subscription_payment":false,"is_first_subscription_payment":false,"email":"donor@example.com","tier_name":null,"amount":"15.00","kofi_transaction_id":"don_003","from_name":"Big Donor","message":"Amazing project!"}'
```

---

## 6. Invalid Verification Token

```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'data={"verification_token":"wrong-token","type":"Donation","email":"test@test.com","amount":"5.00","kofi_transaction_id":"bad_001"}'
```

Expected: `403 {"error":"Invalid verification token"}`

---

## 7. Missing Data Field

```bash
curl -X POST http://localhost:9500/kofi/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'something=else'
```

Expected: `400 {"error":"Missing data field"}`

---

## Ko-fi Email Linking (requires auth cookie)

Link email:
```bash
curl -X POST http://localhost:9500/link-kofi-email \
  -H "Content-Type: application/json" \
  --cookie "next-auth.session-token=YOUR_JWT_TOKEN" \
  -d '{"kofiEmail":"supporter@example.com"}'
```

Check status:
```bash
curl http://localhost:9500/kofi-link-status \
  --cookie "next-auth.session-token=YOUR_JWT_TOKEN"
```

---

## Full End-to-End Test Flow

1. **Login** to the app (Discord or Google)
2. **Link Ko-fi email** in Preferences > Ko-fi tab (enter `test@example.com`)
3. **Send subscription webhook**:
   ```bash
   curl -X POST http://localhost:9500/kofi/webhook \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":true,"is_first_subscription_payment":true,"email":"test@example.com","tier_name":"Legendary","amount":"5.00","kofi_transaction_id":"e2e_001","from_name":"Test User","message":""}'
   ```
4. **Refresh the app** — role should be updated to Legendary
5. **Send cancellation**:
   ```bash
   curl -X POST http://localhost:9500/kofi/webhook \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":false,"is_first_subscription_payment":false,"email":"test@example.com","tier_name":"Legendary","amount":"0","kofi_transaction_id":"e2e_002","from_name":"Test User","message":""}'
   ```
6. Role stays until 30 days after last payment, then downgrades to Common on next login.

---

## Unmatched Webhook Flow

1. **Send webhook before linking** (user hasn't linked their Ko-fi email yet):
   ```bash
   curl -X POST http://localhost:9500/kofi/webhook \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d 'data={"verification_token":"YOUR_KOFI_VERIFICATION_TOKEN","type":"Subscription","is_subscription_payment":true,"is_first_subscription_payment":true,"email":"pending@example.com","tier_name":"Enchanted","amount":"10.00","kofi_transaction_id":"unmatched_001","from_name":"Pending User","message":""}'
   ```
   Expected: `{"status":"stored_for_linking"}`

2. **User links email** in app (enters `pending@example.com` in Ko-fi tab)
3. Pending purchase is automatically applied, role upgraded to Enchanted.
