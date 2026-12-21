package com.example.exam.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class User {
    private Long id;
    private String username;
    private String password;
    private String salt;
    private String realName;
    private String role;
    private String phone;
    private Integer status;
    private LocalDateTime createTime;
}
