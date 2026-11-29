package com.groceryapp.config;

import com.groceryapp.model.Category;
import com.groceryapp.model.Product;
import com.groceryapp.model.User;
import com.groceryapp.repository.CategoryRepository;
import com.groceryapp.repository.ProductRepository;
import com.groceryapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Only seed if database is empty
        if (categoryRepository.count() > 0) {
            return;
        }

        // Create categories
        Category fruits = new Category(null, "Fruits & Vegetables");
        Category dairy = new Category(null, "Dairy & Eggs");
        Category snacks = new Category(null, "Snacks & Beverages");
        Category bakery = new Category(null, "Bakery & Bread");

        categoryRepository.save(fruits);
        categoryRepository.save(dairy);
        categoryRepository.save(snacks);
        categoryRepository.save(bakery);

        // Create products
        productRepository.save(new Product(null, "Fresh Apples", fruits, new BigDecimal("180"), 100,
                "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400", "Crisp and sweet red apples (1kg)"));
        
        productRepository.save(new Product(null, "Bananas", fruits, new BigDecimal("60"), 150,
                "https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400", "Fresh yellow bananas (1 Dozen)"));
        
        productRepository.save(new Product(null, "Organic Carrots", fruits, new BigDecimal("40"), 80,
                "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400", "Organic farm-fresh carrots (1kg)"));

        productRepository.save(new Product(null, "Whole Milk", dairy, new BigDecimal("65"), 60,
                "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400", "Fresh whole milk (1 Liter)"));
        
        productRepository.save(new Product(null, "Cheddar Cheese", dairy, new BigDecimal("250"), 40,
                "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=400", "Sharp cheddar cheese block (200g)"));
        
        productRepository.save(new Product(null, "Greek Yogurt", dairy, new BigDecimal("90"), 50,
                "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400", "Creamy Greek yogurt (400g)"));

        productRepository.save(new Product(null, "Potato Chips", snacks, new BigDecimal("50"), 100,
                "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400", "Classic salted potato chips"));
        
        productRepository.save(new Product(null, "Orange Juice", snacks, new BigDecimal("120"), 45,
                "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400", "Fresh squeezed orange juice (1 Liter)"));

        productRepository.save(new Product(null, "Sourdough Bread", bakery, new BigDecimal("80"), 30,
                "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400", "Artisan sourdough bread loaf"));
        
        productRepository.save(new Product(null, "Croissants", bakery, new BigDecimal("150"), 25,
                "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400", "Butter croissants, pack of 4"));

        // Create demo users - Updated for GreenCart (USER and SELLER roles)
        User admin = new User();
        admin.setName("Admin User");
        admin.setEmail("admin@grocery.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole(User.Role.SELLER);  // Changed from ADMIN to SELLER
        admin.setPhone("+1234567890");
        userRepository.save(admin);

        User customer = new User();
        customer.setName("John Customer");
        customer.setEmail("customer@test.com");
        customer.setPassword(passwordEncoder.encode("customer123"));
        customer.setRole(User.Role.USER);  // Changed from CUSTOMER to USER
        customer.setPhone("+1234567891");
        userRepository.save(customer);

        // REMOVED: Delivery Partner (not used in GreenCart model)
        // User delivery = new User();
        // delivery.setName("Mike Delivery");
        // delivery.setEmail("delivery@test.com");
        // delivery.setPassword(passwordEncoder.encode("delivery123"));
        // delivery.setRole(User.Role.DELIVERY_PARTNER);
        // delivery.setPhone("+1234567892");
        // userRepository.save(delivery);

        System.out.println("✅ Database seeded successfully!");
        System.out.println("Demo accounts created (GreenCart model):");
        System.out.println("  Seller: admin@grocery.com / admin123");
        System.out.println("  User: customer@test.com / customer123");
    }
}
