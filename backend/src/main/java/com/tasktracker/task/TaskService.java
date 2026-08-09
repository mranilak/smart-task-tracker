package com.tasktracker.task;

import com.tasktracker.user.User;
import com.tasktracker.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<Map<String, Object>> getTasks(String userId) {
        User user = findUser(userId);
        return taskRepository.findAllByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public List<Map<String, Object>> replaceTasks(String userId, List<Map<String, Object>> payload) {
        User user = findUser(userId);

        taskRepository.deleteAllByUser(user);
        taskRepository.flush();

        List<Task> entities = new ArrayList<>();
        if (payload != null) {
            for (Map<String, Object> item : payload) {
                if (item == null) continue;

                String clientId = string(item.get("id"));
                String title = string(item.get("title"));

                if (clientId == null || clientId.isBlank() || title == null || title.isBlank()) {
                    continue;
                }

                Task t = new Task();
                t.setClientTaskId(clientId);
                t.setUser(user);
                t.setTitle(title.trim().substring(0, Math.min(title.trim().length(), 500)));
                t.setDueDate(stringOrEmpty(item.get("dueDate")));
                t.setPriority(stringOrDefault(item.get("priority"), "Medium"));
                t.setCategory(stringOrDefault(item.get("category"), "Other"));
                t.setRecurrence(stringOrDefault(item.get("recurrence"), "none"));
                t.setCompleted(booleanValue(item.get("completed")));
                t.setPinned(booleanValue(item.get("pinned")));
                t.setCreatedAt(parseInstant(item.get("createdAt")));
                t.setUpdatedAt(parseInstant(item.get("updatedAt")));
                t.setCompletedAt(parseNullableInstant(item.get("completedAt")));
                t.setCompletionCount(intValue(item.get("completionCount")));

                entities.add(t);
            }
        }

        taskRepository.saveAll(entities);
        return entities.stream().map(this::toDto).toList();
    }

    private User findUser(String userId) {
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User ID is required.");
        }
        return userRepository.findByUserId(userId.trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User ID not found."));
    }

    private Map<String, Object> toDto(Task t) {
        return Map.ofEntries(
                Map.entry("id", t.getClientTaskId()),
                Map.entry("title", t.getTitle()),
                Map.entry("dueDate", t.getDueDate() == null ? "" : t.getDueDate()),
                Map.entry("priority", t.getPriority() == null ? "Medium" : t.getPriority()),
                Map.entry("category", t.getCategory() == null ? "Other" : t.getCategory()),
                Map.entry("recurrence", t.getRecurrence() == null ? "none" : t.getRecurrence()),
                Map.entry("completed", t.isCompleted()),
                Map.entry("pinned", t.isPinned()),
                Map.entry("createdAt", t.getCreatedAt()),
                Map.entry("updatedAt", t.getUpdatedAt()),
                Map.entry("completedAt", t.getCompletedAt() == null ? "" : t.getCompletedAt()),
                Map.entry("completionCount", t.getCompletionCount())
        );
    }

    private String string(Object value) {
        return value == null ? null : String.valueOf(value);
    }

    private String stringOrEmpty(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private String stringOrDefault(Object value, String fallback) {
        String v = string(value);
        return v == null || v.isBlank() ? fallback : v;
    }

    private boolean booleanValue(Object value) {
        if (value instanceof Boolean b) return b;
        return value != null && Boolean.parseBoolean(String.valueOf(value));
    }

    private int intValue(Object value) {
        try { return value == null ? 0 : Integer.parseInt(String.valueOf(value)); }
        catch (Exception e) { return 0; }
    }

    private Instant parseInstant(Object value) {
        try {
            return value == null ? Instant.now() : Instant.parse(String.valueOf(value));
        } catch (Exception e) {
            return Instant.now();
        }
    }

    private Instant parseNullableInstant(Object value) {
        if (value == null || String.valueOf(value).isBlank()) return null;
        try { return Instant.parse(String.valueOf(value)); }
        catch (Exception e) { return null; }
    }
}
