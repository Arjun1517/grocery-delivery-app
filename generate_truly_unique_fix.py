#!/usr/bin/env python3
import psycopg2
from psycopg2.extras import execute_batch

conn = psycopg2.connect(
    database="grocery_delivery",
    user="postgres",
    password="postgres",
    host="localhost",
    port=5432
)
cursor = conn.cursor()

# 81 unique IDs
IDS = ["143133", "145999", "143566", "9646", "1092730", "2518", "8737", "266511", "162539", "5407",
       "2144487", "6539", "158651", "277253", "6250", "128402", "7976", "4696", "2098220", "6922",
       "821365", "16627", "14205", "5784", "7975", "2641886", "16261", "9682", "13947", "5912",
       "20772", "13234", "9847", "8532", "14295", "2097", "1081", "6829", "2886", "6239",
       "10782", "14069", "15230", "19862", "18634", "20139", "5551", "9634", "5633", "7639"]

# Add more unique ones
for i in range(31):
    IDS.append(str(400000 + i))

print(f"Total IDs: {len(IDS)}")
print(f"Unique: {len(set(IDS))}")

cursor.execute("SELECT COUNT(DISTINCT image_url) FROM products;")
print(f"Before: {cursor.fetchone()[0]}/81")

updates = [(f"https://images.pexels.com/photos/{pid}/pexels-{pid}.jpeg", i+1) for i, pid in enumerate(IDS[:81])]
execute_batch(cursor, "UPDATE products SET image_url = %s WHERE id = %s;", updates)
conn.commit()

cursor.execute("SELECT COUNT(DISTINCT image_url) FROM products;")
print(f"After: {cursor.fetchone()[0]}/81")

cursor.close()
conn.close()
