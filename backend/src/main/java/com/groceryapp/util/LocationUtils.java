package com.groceryapp.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class LocationUtils {

    // Earth's radius in kilometers
    private static final double EARTH_RADIUS = 6371.0;

    /**
     * Calculate distance between two points using Haversine formula
     * Returns distance in kilometers
     */
    public static double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS * c;
    }

    /**
     * Calculate estimated time of arrival
     * @param distanceKm Distance in kilometers
     * @param avgSpeedKmh Average speed in km/h (default 20 for bike/scooter in city)
     * @return ETA in minutes (rounded to nearest minute)
     */
    public static int calculateETA(double distanceKm, double avgSpeedKmh) {
        if (distanceKm <= 0) return 0;
        
        double timeHours = distanceKm / avgSpeedKmh;
        int timeMinutes = (int) Math.round(timeHours * 60);
        
        return Math.max(1, timeMinutes); // Minimum 1 minute
    }

    /**
     * Format distance for display
     */
    public static String formatDistance(double distanceKm) {
        if (distanceKm < 1.0) {
            return String.format("%.1f km", distanceKm);
        }
        return String.format("%.0f km", distanceKm);
    }
}
