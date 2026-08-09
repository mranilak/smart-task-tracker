package com.tasktracker.task;

import com.tasktracker.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findAllByUserOrderByCreatedAtDesc(User user);
    void deleteAllByUser(User user);
}
