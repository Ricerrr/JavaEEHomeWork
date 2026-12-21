package com.example.exam.service;

import com.example.exam.dto.LoginDTO;
import com.example.exam.dto.RegisterDTO;
import com.example.exam.entity.User;
import com.example.exam.vo.LoginVO;

public interface UserService {
    LoginVO login(LoginDTO dto);
    LoginVO register(RegisterDTO dto);
    User findById(Long id);
}
