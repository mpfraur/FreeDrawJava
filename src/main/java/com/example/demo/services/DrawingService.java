package com.example.demo.services;

import org.springframework.stereotype.Service;

@Service
public class DrawingService {

    public static String randomNameGenerator() {
        String[] names = {"Pictire", "Drawing", "Sketch", "Scribble"};
        String[] verbs = {"Dog", "Boat", "flower", "Skeleton"};
        String randomName = names[(int)(Math.random() * names.length)];
        String randomVerb = verbs[(int)(Math.random() * verbs.length)];
        return randomName + randomVerb + (int)(Math.random() * 1000);
    }
}