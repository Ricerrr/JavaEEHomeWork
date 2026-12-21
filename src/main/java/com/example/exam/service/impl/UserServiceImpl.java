package com.example.exam.service.impl;

import com.example.exam.common.BusinessException;
import com.example.exam.dto.LoginDTO;
import com.example.exam.dto.RegisterDTO;
import com.example.exam.entity.User;
import com.example.exam.mapper.UserMapper;
import com.example.exam.service.UserService;
import com.example.exam.util.JwtUtil;
import com.example.exam.util.MD5Util;
import com.example.exam.vo.LoginVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserMapper userMapper;
    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public LoginVO login(LoginDTO dto) {
        User user = userMapper.findByUsername(dto.getUsername());
        if (user == null) {
            throw new BusinessException("用户不存在");
        }
        if (user.getStatus() == null || user.getStatus() != 1) {
            throw new BusinessException("账号已被禁用");
        }
        String pwd = MD5Util.md5(dto.getPassword(), user.getSalt());
        if (!pwd.equals(user.getPassword())) {
            throw new BusinessException("密码错误");
        }
        return buildVO(user);
    }

    @Override
    public LoginVO register(RegisterDTO dto) {
        if (userMapper.countByUsername(dto.getUsername()) > 0) {
            throw new BusinessException("用户名已存在");
        }
        String salt = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setSalt(salt);
        user.setPassword(MD5Util.md5(dto.getPassword(), salt));
        user.setRealName(dto.getRealName() == null ? dto.getUsername() : dto.getRealName());
        user.setPhone(dto.getPhone());
        user.setRole("student");
        user.setStatus(1);
        userMapper.insert(user);
        return buildVO(user);
    }

    @Override
    public User findById(Long id) {
        User user = userMapper.findById(id);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }
        return user;
    }

    private LoginVO buildVO(User user) {
        LoginVO vo = new LoginVO();
        vo.setUserId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setRealName(user.getRealName());
        vo.setRole(user.getRole());
        vo.setToken(jwtUtil.generate(user.getId(), user.getUsername(), user.getRole()));
        return vo;
    }
}
