package com.example.exam.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

public class MD5Util {
    /** MD5(明文 + salt)，与建表 SQL 中的默认账号保持一致 */
    public static String md5(String text, String salt) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] bytes = md.digest((text + salt).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) {
                sb.append(String.format("%02x", b & 0xff));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
