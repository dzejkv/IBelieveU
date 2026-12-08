# What changes when you pay a merchant? (one-page cheat sheet)

## Definitions

## Key rules
- **Where the money goes:** Amina’s balance (250.00 → 230.00) → transactions row (`merchant_id 1`, `receiver_id NULL`) → Bingo Market (no balance column) → Real payout (not in Nummo)

| Check | Expected |
|---|---|
| New row | id 6, Bingo Market, **Shopping**, €20.00, completed |
| Amina | €230.00 |
| Tarik | €120.00 (unchanged) |
| Shopping filter | ids 6 and 3 |
| Merchant balance | none: `id, name, category_id, contact_email, created_at` |

## Common mistakes
1. “The merchant receives the money inside Nummo.” Nummo only records that Amina paid Bingo Market. There is no merchant balance and no payout, so the €20 disappears from the simulation. Paying a real shop needs a payment provider and a settlement to the shop’s bank (lesson 14).

## 3 practice questions
1. Amina pays Bingo Market €20 and leaves **Category** on “No category”. Which category does the stored row get?
2. Whose balance goes up when Amina pays a merchant?
3. A request sends both `receiver_id: 3` and `merchant_id: 1`. What happens?

<details><summary>Answers</summary>

1. **Shopping** `validateNew()` fills an empty category with the merchant’s `category_id`, which is 3 (Shopping) for Bingo Market.
2. **Nobody’s** `moveMoney()` only credits `receiver_id`, which is NULL for merchant payments, and merchants have no balance column.
3. **400: set either receiver_id or merchant_id** Exactly one destination is allowed: `$hasReceiver === $hasMerchant` throws the 400.

</details>
