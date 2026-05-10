package com.chatbot.repository;

import com.chatbot.entity.Message;
import com.chatbot.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByUserOrderByCreatedAtAsc(User user);
    void deleteByUser(User user);
}
