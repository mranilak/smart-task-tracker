package com.tasktracker.api;

import com.tasktracker.task.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users/{userId}/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<?> getTasks(@PathVariable String userId) {
        return ResponseEntity.ok(taskService.getTasks(userId));
    }

    @PutMapping
    public ResponseEntity<?> replaceTasks(
            @PathVariable String userId,
            @RequestBody List<Map<String, Object>> tasks) {
        return ResponseEntity.ok(taskService.replaceTasks(userId, tasks));
    }
}
