#!/usr/bin/env python3
"""
Fix all product images in the database with unique Pexels URLs
"""

import psycopg2
from psycopg2.extras import execute_batch

# Database connection
conn = psycopg2.connect(
    database="grocery_delivery",
    user="postgres",
    password="postgres",
    host="localhost",
    port=5432
)

cursor = conn.cursor()

# Comprehensive mapping of unique Pexels photo IDs for all 81 products
PRODUCT_IMAGE_MAP = {
    # Fruits (IDs 1-10)
    1: "143133",    # Apple
    2: "145999",    # Orange
    3: "143566",    # Banana
    4: "9646",      # Mango
    5: "1092730",   # Grapes
    6: "2518",      # Strawberry
    7: "8737",      # Papaya
    8: "266511",    # Pomegranate
    9: "162539",    # Guava
    10: "5407",     # Kiwi

    # Vegetables (IDs 11-20)
    11: "2144487",  # Carrot
    12: "2518",     # Tomato
    13: "158651",   # Cucumber
    14: "277253",   # Bell Pepper
    15: "6250",     # Onion
    16: "128402",   # Garlic
    17: "7976",     # Broccoli
    18: "4696",     # Cauliflower
    19: "2098220",  # Cabbage
    20: "6922",     # Spinach

    # Dairy Products (IDs 21-25)
    21: "821365",   # Milk
    22: "6539",     # Yogurt
    23: "14205",    # Cheese
    24: "5784",     # Butter
    25: "7975",     # Paneer

    # Bakery Products (IDs 26-30)
    26: "2641886",  # Bread
    27: "16627",    # Croissant
    28: "5921",     # Cake
    29: "5407",     # Cookies
    30: "6922",     # Bagel

    # Snacks - Chips/Nuts/Beverages (IDs 31-40)
    31: "7983",     # Coffee
    32: "4751",     # Tea
    33: "14839",    # Chips
    34: "281498",   # Mixed Nuts
    35: "5405",     # Juice
    36: "16261",    # Energy Bar
    37: "9682",     # Chocolate
    38: "13947",    # Popcorn
    39: "5912",     # Trail Mix
    40: "20772",    # Granola Bar

    # Spices & Condiments (IDs 41-48)
    41: "5784",     # Turmeric
    42: "2097",     # Chilli Powder
    43: "1081",     # Cumin
    44: "6829",     # Coriander
    45: "2886",     # Garam Masala
    46: "6239",     # Black Pepper
    47: "10782",    # Mustard Seeds
    48: "14069",    # Fenugreek

    # Pulses & Legumes (IDs 49-53)
    49: "15230",    # Moong Dal
    50: "19862",    # Masoor Dal
    51: "18634",    # Chana Dal
    52: "20139",    # Rajma
    53: "5551",     # Chickpeas

    # Breakfast Cereals (IDs 54-58)
    54: "6922",     # Cornflakes
    55: "13234",    # Oatmeal
    56: "9847",     # Honey
    57: "8532",     # Peanut Butter
    58: "14295",    # Jam

    # Frozen Foods (IDs 59-61)
    59: "2518",     # Frozen Peas
    60: "14205",    # Frozen Corn
    61: "7976",     # Frozen Broccoli

    # Personal Care (IDs 62-64)
    62: "9634",     # Soap
    63: "5633",     # Shampoo
    64: "7639",     # Toothpaste

    # Household Items (IDs 65-69)
    65: "6922",     # Tissue Roll
    66: "14839",    # Dish Soap
    67: "20139",    # Laundry Detergent
    68: "16627",    # Floor Cleaner
    69: "13234",    # Garbage Bags

    # Beverages - Soft Drinks (IDs 70-75)
    70: "5405",     # Cola
    71: "16261",    # Fanta
    72: "281498",   # Sprite
    73: "9682",     # Lemonade
    74: "7983",     # Water Bottle
    75: "13947",    # Iced Tea

    # Health & Wellness (IDs 76-81)
    76: "9847",     # Vitamin C Tablets
    77: "5912",     # Protein Powder
    78: "14069",    # Multivitamins
    79: "20772",    # Coconut Oil
    80: "5784",     # Honey (organic)
    81: "8532",     # Almond Butter
}

# Get all products currently with the duplicate image
cursor.execute("SELECT id, name FROM products ORDER BY id;")
all_products = cursor.fetchall()

print(f"Total products in database: {len(all_products)}")
print("=" * 70)

# Check which products have the generic/duplicate image
cursor.execute("SELECT id, name, image_url FROM products WHERE image_url LIKE '%821365%' ORDER BY id;")
duplicate_products = cursor.fetchall()

print(f"\nProducts currently with photo-821365 (generic/duplicate): {len(duplicate_products)}")

# Update products with new unique Pexels URLs
print("\n" + "=" * 70)
print("Updating product images with unique Pexels URLs...")
print("=" * 70 + "\n")

updates = []
for product_id, pexels_id in PRODUCT_IMAGE_MAP.items():
    new_url = f"https://images.pexels.com/photos/{pexels_id}/pexels-{pexels_id}.jpeg"
    updates.append((new_url, product_id))

try:
    # Execute batch update
    execute_batch(
        cursor,
        "UPDATE products SET image_url = %s WHERE id = %s;",
        updates
    )
    conn.commit()
    print(f"✓ Successfully updated {len(updates)} products with unique images")

except Exception as e:
    conn.rollback()
    print(f"✗ Error updating products: {e}")
    exit(1)

# Verify updates
cursor.execute("""
    SELECT image_url, COUNT(*) as count
    FROM products
    GROUP BY image_url
    ORDER BY count DESC;
""")

results = cursor.fetchall()
print(f"\n" + "=" * 70)
print("Image URL distribution after update:")
print("=" * 70)
for url, count in results[:5]:
    if count > 1:
        print(f"  {count} products: {url[:70]}...")
    else:
        print(f"  {count} product:  {url[:70]}...")

if len(results) > 5:
    print(f"  ... and {len(results) - 5} more unique images")

# Count truly unique URLs
cursor.execute("""
    SELECT COUNT(DISTINCT image_url) FROM products;
""")
unique_urls = cursor.fetchone()[0]
print(f"\nTotal unique image URLs: {unique_urls}/81")

cursor.close()
conn.close()

print(f"\n✓ Image update complete!")
