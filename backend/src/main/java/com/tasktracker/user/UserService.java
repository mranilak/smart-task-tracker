package com.tasktracker.user;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.Map;

@Service
public class UserService {

    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User create(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name is required.");
        }

        String cleanName = name.trim();
        if (cleanName.length() > 120) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name is too long.");
        }

        String userId = generateUniqueId();
        return userRepository.save(new User(userId, cleanName));
    }

    public User find(String userId) {
        return userRepository.findByUserId(normalize(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User ID not found."));
    }

    public Map<String, Object> login(String userId) {
        User user = find(userId);
        return Map.of(
                "userId", user.getUserId(),
                "name", user.getName(),
                "createdAt", user.getCreatedAt()
        );
    }

    private String normalize(String userId) {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User ID is required.");
        }
        return userId.trim().toUpperCase();
    }

    private String generateUniqueId() {
        for (int attempt = 0; attempt < 100; attempt++) {
            StringBuilder code = new StringBuilder("TT-");
            for (int i = 0; i < 6; i++) {
                code.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
            }
            String id = code.toString();
            if (!userRepository.existsByUserId(id)) {
                return id;
            }
        }
        throw new IllegalStateException("Could not generate a unique User ID.");
    }
}
