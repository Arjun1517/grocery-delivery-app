#!/usr/bin/env python3
"""
Verify product images in database
"""

import psycopg2

# Database connection
conn = psycopg2.connect(
    database="grocery_delivery",
    user="postgres",
    password="postgres",
    host="localhost",
    port=5432
)

cursor = conn.cursor()

print("=" * 70)
print("PRODUCT IMAGE VERIFICATION")
print("=" * 70)

# Count unique URLs
cursor.execute("""
    SELECT COUNT(DISTINCT image_url) FROM products;
""")
unique_count = cursor.fetchone()[0]
print(f"\n✓ Unique image URLs: {unique_count}/81 products")

# Show distribution
cursor.execute("""
    SELECT image_url, COUNT(*) as count
    FROM products
    GROUP BY image_url
    ORDER BY count DESC
    LIMIT 10;
""")

results = cursor.fetchall()
print(f"\n✓ Image URL distribution (top 10):")
for url, count in results:
    photo_id = url.split('/photos/')[1].split('/')[0]
    if count > 1:
        print(f"  {count} products: photo-{photo_id}")
    else:
        print(f"  {count} product:  photo-{photo_id}")

# Show all products with their images
print(f"\n" + "=" * 70)
print("All 81 products with their image URLs:")
print("=" * 70 + "\n")

cursor.execute("""
    SELECT id, name, image_url FROM products ORDER BY id;
""")

products = cursor.fetchall()
image_to_products = {}

for prod_id, name, url in products:
    photo_id = url.split('/photos/')[1].split('/')[0]
    print(f"{prod_id:2d}. {name:30s} → photo-{photo_id}")
    
    if photo_id not in image_to_products:
        image_to_products[photo_id] = []
    image_to_products[photo_id].append((prod_id, name))

# Check for duplicates
duplicates = {pid: prods for pid, prods in image_to_products.items() if len(prods) > 1}

if duplicates:
    print(f"\n" + "=" * 70)
    print(f"⚠ WARNING: {len(duplicates)} image(s) used by multiple products:")
    print("=" * 70)
    for photo_id, products_list in sorted(duplicates.items()):
        print(f"\nphoto-{photo_id} used by:")
        for pid, name in products_list:
            print(f"  - {pid:2d}. {name}")
else:
    print(f"\n" + "=" * 70)
    print(f"✓ SUCCESS: All 81 products have unique images!")
    print("=" * 70)

cursor.close()
conn.close()
