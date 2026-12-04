# Bug Report — BUG-204: `SAVE10` Promo Applied to Total Including Insurance Instead of Base Fare

| Field | Value |
| --- | --- |
| **Bug ID** | BUG-204 |
| **Status** | Verified Fixed (Covered by Regression Spec `car-rental-api.spec.ts`) |
| **Severity** | High (Financial / Pricing Integrity) |
| **Priority** | P1 (Blocker for Release) |
| **Module** | Checkout Pricing Engine (`POST /api/bookings` & UI Fare Preview) |
| **Environment** | Staging Sandbox v1.3 (`Node 24`, Chromium 135, Desktop `1280x720`) |
| **Reported By** | Hariom Prajapati (QA Automation Engineer) |

---

## Summary
When a user books a vehicle with **Zero-Depreciation Insurance enabled** and applies promo code **`SAVE10`**, the UI preview and legacy pricing helper discounted 10% of `(baseFare + insuranceFee)` instead of 10% of `baseFare` only, violating policy rule **`POL-PROMO-02`**.

---

## Preconditions
- Vehicle `veh-sedan-01` (**Honda City ZX**, daily rate `Rs. 2,200`) is available.
- Policy `POL-PROMO-02` states: *"Promo code SAVE10 applies a 10% discount on the base rental fare. Zero-depreciation insurance adds a flat Rs. 350 per booking day."*

---

## Steps to Reproduce
1. Open the DriveFlow Car Rental Checkout page (`/`).
2. Select **Honda City ZX** (`veh-sedan-01`).
3. Enter Customer Name: `Priya Nair`, Rental Days: `5`.
4. Check **Add Zero-Depreciation Insurance (Rs. 350/day)**.
5. Enter Promo Code: `SAVE10` and click **Confirm Booking**.
6. Inspect both the UI **Estimated Total** and `POST /api/bookings` JSON response.

---

## Expected Result
- `baseFare` = `2200 * 5` = **Rs. 11,000**
- `insuranceFee` = `350 * 5` = **Rs. 1,750**
- `discountInr` = `10% of 11,000 (baseFare only)` = **Rs. 1,100**
- `totalInr` = `11,000 + 1,750 - 1,100` = **Rs. 11,650**

## Actual Result (Before Fix)
- `discountInr` was computed as `10% of (11,000 + 1,750)` = **Rs. 1,275**
- `totalInr` returned **Rs. 11,475** (undercharging **Rs. 175** per 5-day booking).

---

## Captured API Logs (Before Fix)

```http
POST /api/bookings HTTP/1.1
Content-Type: application/json

{
  "vehicleId": "veh-sedan-01",
  "customerName": "Priya Nair",
  "days": 5,
  "includeInsurance": true,
  "promoCode": "SAVE10"
}
```

```json
HTTP/1.1 201 Created
{
  "booking": {
    "bookingId": "BK-1002",
    "pricing": {
      "baseFare": 11000,
      "insuranceFee": 1750,
      "discountInr": 1275,
      "totalInr": 11475,
      "promoApplied": true
    }
  }
}
```

---

## Root Cause & Regression Prevention
- **Root Cause:** `calculateFare()` computed `Math.round((baseFare + insuranceFee) * 0.1)` instead of `Math.round(baseFare * 0.1)`.
- **Verification & Guardrail:** Added explicit assertion `expect(booking.pricing.totalInr).toBe(11650)` in `tests/api/car-rental-api.spec.ts` and multi-day data-driven checks in `src/data/bookingData.json`.
