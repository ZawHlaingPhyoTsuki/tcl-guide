# TCL Guide

Local discovery platform for Tachileik, Myanmar. Helps people discover local businesses (food, cafes, shops, services, and more) more easily than through Telegram posts or scattered social media.

## Language

**Place**:
A discoverable local business: a restaurant, cafe, bakery, shop, pharmacy, salon, hotel, or service.
_Avoid_: Restaurant (too narrow), Listing, Venue, Spot

**Category**:
A grouping for Places (restaurant, cafe, bakery, street_food, clothes, pharmacy, electronics, salon, hotel, shop). A separate relation, not an enum, because categories evolve.
_Avoid_: Type, Tag, Cuisine (cuisine is a future refinement, not today's term)

**Admin**:
A single Better Auth user whose email matches `ADMIN_EMAIL`. Provision the account through the Better Auth CLI; public registration is disabled.
_Avoid_: Moderator, Owner, Staff

**Area**:
A named neighborhood or township grouping for Places (e.g. "San Sai", "Night Market"). A separate relation, like Category, because areas evolve; deleting an area that still has places is blocked.
_Avoid_: Township (too formal — many businesses have no formal address), Zone, District

**PriceLevel**:
A coarse price tier for a Place: LOW (Budget, $), MID (Moderate, $$), HIGH (Premium, $$$). Complements the free-text price note (e.g. "2,000-5,000 Ks per person"), which carries the specifics.
_Avoid_: PriceRange (the old free-text column name), PriceTier

**Tag**:
An optional fixed-vocabulary label on a Place (halal, vegetarian, delivery, dine-in, takeaway, parking, wifi, air-conditioned, kid-friendly, accepts-thb, accepts-mmk). A plain string list, not a DB enum, validated against the vocabulary in code.
_Avoid_: Cuisine (a future refinement, not today's term)
